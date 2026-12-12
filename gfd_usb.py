import glob,sys,os,tty,termios,time,re,urllib.request,json,select
url='http://127.0.0.1:1880/gfd/tag/GFD-3F9C'
http=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def get(s=''):
    with http.open(url+s,timeout=1) as r: return json.load(r)
def bridge():
    port = sys.argv[1] if len(sys.argv)>1 else None
    if not port:
        ports=sorted({p for pattern in ('/dev/cu.usbmodem*','/dev/cu.usbserial*','/dev/cu.wchusbserial*') for p in glob.glob(pattern)})
        if len(ports)!=1:
            raise SystemExit("Specify the ESP32 COM port: python3 gfd_usb.py /dev/cu.usb...  Choices: "+str(ports))
        port=ports[0]
    fd=os.open(port,os.O_RDWR|os.O_NONBLOCK|os.O_NOCTTY)
    try: run(fd)
    finally: os.close(fd)
def run(fd):
    tty.setraw(fd)
    a=termios.tcgetattr(fd)
    a[4]=a[5]=termios.B115200
    termios.tcsetattr(fd,termios.TCSANOW,a)
    last=None
    commands={'identity':'x','lost':'l','friend':'f','checkin':'c'}
    mode=None
    line=b''
    alive=sent=0
    pending=None
    deadline=0
    result=""
    print('USB listening',last)

    while True:
        if select.select([fd],[],[],.25)[0]:
            data=os.read(fd,4096)
            if not data: break
            alive=time.monotonic()
            line+=data
            while b'\n' in line:
                row,line=line.split(b'\n',1)
                match=re.fullmatch(rb'Mode: (identity|friend|checkin|lost)',row.strip())
                if pending and time.monotonic()<deadline:
                    fix=re.fullmatch(rb'LocalLBS: (-?\d+\.\d+),(-?\d+\.\d+)',row.strip())
                    if fix:
                        lat,lon=map(float,fix.groups())
                        if abs(lat)<=90 and abs(lon)<=180 and (lat or lon):
                            result=f'&result={pending}&source=LBS&lat={lat:.7f}&lng={lon:.7f}'
                            pending=None
                            sent=0
                            print('Cell fix received')
                    elif row.startswith(b'LBS status: ') and not row.startswith(b'LBS status: stage'):
                        result=f'&result={pending}'
                        pending=None
                        sent=0
                        print('Cell location unavailable')
                if row.startswith((b'Cell: ',b'GPS: ' ,b'Display: ',b'OLED ready',b'OLED not found')):
                    print(row.strip().decode(errors="replace"))
                if match and mode != match[1].decode():
                    mode=match[1].decode()
                    sent=0
                    print('Board confirmed',mode)
                if b'Wi-Fi connected, tag address' in row: raise SystemExit('Wi-Fi connected, yielding to board')
        now=time.monotonic()
        try:
            if mode and now-alive<4 and now-sent>1:
                if pending and now>=deadline:
                    result=f'&result={pending}'
                    pending=None
                r=get('?shown='+mode+result+('&claim=1' if not pending else ''))
                result=""
                if r.get('execute') and not pending:
                    pending=r['execute']
                    deadline=time.monotonic()+65
                    os.write(fd,b'Q\n')
                    print('Requested one cell fix')
                print('Node-RED',r.get('boardMode'),r.get('boardSeen')) if not sent else None
                sent=now
            else: r=get()
            if last is None:
                last=r['updated']
                print('Node-RED connected')
                if r['mode'] in ('lost','identity') and mode and mode!=r['mode']:
                    os.write(fd,(commands[r['mode']]+'\n').encode())
            if r['updated']!=last and r['mode'] in commands:
                os.write(fd,(commands[r['mode']]+'\n').encode())
                last=r['updated']
                print('Sent',r['mode'])
        except OSError: time.sleep(1)
        time.sleep(.15)
while True:
    try: bridge()
    except OSError:
        print('Reconnecting USB')
        time.sleep(2)

// components/saveContact.web.js — "Add to Contacts" on the web (Dec 2026, NFC sticker feature)
//
// A phone's Contacts app understands "vCard" files (.vcf): plain text with one line per field.
// We write one for the other dog's owner and hand it to the browser as a download.
// - iPhone Safari: shows the contact card with "Create New Contact".
// - Android / computer: downloads the .vcf; opening it adds the contact.
// (saveContact.js is the phone-app version. Expo picks the ".web.js" file on the web by itself.)

// Turn the owner + dog into vCard text. In: a dog from FRIENDS. Out: the text of the .vcf file.
function vCardText(dog) {
  return [
    "BEGIN:VCARD", // every vCard starts with this...
    "VERSION:3.0", // ...and says which vCard format it uses
    "FN:" + dog.ownerName, // FN = the full name shown in Contacts
    "TEL;TYPE=CELL:" + (dog.ownerPhone || ""), // mobile phone number
    "EMAIL:" + (dog.ownerEmail || ""), // email address
    "NOTE:" + dog.name + "'s owner (" + dog.breed + ", tag " + dog.tagId + ") · met with Good Friend Dog", // who it is
    "END:VCARD",
  ].join("\r\n"); // vCard lines end with "\r\n" (return + new line)
}

// In: a dog from FRIENDS. Out: nothing (the browser shows the contact card).
export function saveContact(dog) {
  // Blob = a file made in memory; URL.createObjectURL gives it a temporary address
  const file = new Blob([vCardText(dog)], { type: "text/vcard" });
  const address = URL.createObjectURL(file);
  // An invisible link with "download" = "save this file", clicked by code
  const link = document.createElement("a");
  link.href = address;
  link.download = dog.ownerName.replace(/\s+/g, "-") + ".vcf"; // e.g. "Ma-Wenjun.vcf" (no spaces)
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Free the memory a moment later (after the browser has taken the file)
  setTimeout(() => URL.revokeObjectURL(address), 1000);
}

// components/saveContact.js — "Add to Contacts" in the phone app (Expo Go) (Dec 2026)
//
// The web version (saveContact.web.js) gives the browser a contact file. Expo Go cannot add to
// Contacts without an extra native package, so here we open the phone's Share sheet with the
// owner's details: from there you can save or send them.

import { Share } from "react-native"; // the phone's built-in Share sheet

// In: a dog from FRIENDS. Out: nothing.
export function saveContact(dog) {
  Share.share({
    title: dog.ownerName, // shown on Android
    // The details on separate lines ("\n" = new line)
    message: dog.ownerName + "\n" + (dog.ownerPhone || "") + "\n" + (dog.ownerEmail || "") + "\n" + dog.name + "'s owner (Good Friend Dog)",
  });
}

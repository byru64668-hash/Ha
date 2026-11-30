SCHOOLTRACK EAPIHS — TWO MODES + SMART ITEM SCANNER

CONTENTS
- Guest Mode: view dashboard and inventory only.
- Admin Mode: add/edit/delete inventory, borrow/return items, track repair and missing/found items, submit reports, view history, backup/restore, and export CSV.
- Category-first item selection: choose an equipment category, then the Specific Item dropdown shows only items in that category. The form does not show technical category-level labels.
- Multi-item Smart Photo Scanner: choose a supported school item (such as chair, laptop, keyboard, mouse, monitor/TV, book, sports ball, badminton racket, bottle, scissors, backpack, clock, cup, bowl, remote control or baseball bat), take/upload a photo, and estimate visible matching objects. Admin confirmation is required before the quantity is added to inventory.
- Dashboard totals: total, available, borrowed, repair, missing.
- Local storage, maroon and green theme, Times New Roman, click sound, dark mode, PWA/offline app shell.

IMPORTANT SCANNER NOTES
The scanner uses TensorFlow.js and the COCO-SSD Lite object-detection model in the browser. The first scan needs an internet connection to download the model and libraries. Once loaded, image detection runs in the browser; the selected photo is not sent to a SchoolTrack server. It supports only a limited set of COCO object classes, mapped to selected school inventory item names. It does NOT recognize every school item: printers, routers, fans, brooms, hammers, microscopes and many other equipment types are not supported by this model. Similar objects can be confused (for example, COCO “sports ball” cannot distinguish basketball from volleyball, and “tv” cannot verify a computer monitor). Overlapping, hidden, distant, or poorly lit objects can be missed. Always inspect the photo and confirm the count before adding stock.

ACCESS AND DATA LIMITATIONS
There is no login, password, Firebase, or Supabase. Guest and Admin are separate app modes, but Admin Mode is NOT password-protected: anyone who can open the app can choose Admin Mode. This is a mode switch for convenience, not secure access control. Do not use it to protect confidential records.

Inventory, reports, and history are stored only in the browser/device that is using the app. They do not automatically sync to other phones. Use Download Backup regularly and keep the backup file safe. Clearing browser/site data may erase local records.

GITHUB PAGES / INSTALLATION
1. Extract this ZIP.
2. Upload all files together to the root of your GitHub repository (keep the file names and folder level unchanged).
3. Enable GitHub Pages for the repository if it is not already enabled.
4. Open the published HTTPS website on the phone.
5. Choose Guest Mode or Admin Mode.
6. For the scanner, allow camera/photo access and use a clear photo. The first scan needs internet.
7. In Chrome, use the browser menu and choose Install app or Add to Home screen if offered.

This package has not been live-tested on your specific Android phone or GitHub Pages deployment. Test the scanner with actual school photos before using its count for official inventory.

UPDATED ADD ITEM CATEGORIES
ICT Equipment, Furniture, Electrical Equipment, Classroom Supplies, Sports Equipment, Cleaning Equipment, Maintenance Tools, Laboratory Equipment, Library Resources, and Safety and First Aid. Select a category first; the Specific Item dropdown then shows only matching items. A short branded loading animation appears when the app starts.

VERSION 4 UPDATE
- Dashboard Request Item form for Guest and Admin; Admin can approve, reject, or delete requests.
- Request count and request records are included in local storage and JSON backup/restore.
- Settings: text size, color palette, English/Filipino preference, light/dark/system mode, sound on/off, and volume.
- Animated maroon-and-green loading screen with floating inventory boxes, glowing orbit, and animated progress bar.
- Requests and inventory remain local to the same browser/device. They do not sync to another phone or notify a remote administrator.
- Admin Mode remains unprotected because this package has no login or cloud authentication.


LATEST INTERFACE UPDATE
- Add Item and Smart Item Scanner are combined on one Add / Scan Item page and use one dashboard and navigation shortcut.
- The header no longer has Switch Mode or a sound toggle. Settings is the main control for sound, volume, text size, colors, language preference, and display mode.
- To change Guest/Admin mode, return to the app's initial mode selection by reopening the app; there is no in-app Switch Mode button.


VERSION 6 UPDATE
- Settings is available from the single gear button in the top header; duplicate dashboard and bottom-navigation Settings shortcuts were removed.
- Sound volume now has a Lower-to-Louder slider, live percentage, and Test Sound button. The selected volume is saved on this device and applied to button sounds.


VERSION 7 UPDATE
- Repacked the current SchoolTrack source files with the Request Item Dashboard feature.
- Guest and Admin can submit an item request with requester name, item, quantity, and purpose.
- Admin can approve, reject, or delete requests from the Item Requests page.
- The Dashboard shows the number of pending requests.
- Requests are saved locally on the same device/browser and are not automatically shared with another phone.


VERSION 8 — BORROWING WORKFLOW UPDATE
- Added a Guest Borrow Item form with name, item, quantity, and purpose.
- Kept a separate Guest Request Item form with name, item, quantity, and purpose.
- Admin can approve or reject both borrowing and item requests.
- Approving a borrowing request checks available stock, subtracts the approved quantity from Available, and adds it to Borrowed. If stock is insufficient, approval is blocked.
- Admin inventory controls include send-to-repair and complete-repair actions, plus return and missing/found tracking.
- Added the missing responsive style.css file and refreshed the offline cache version.

IMPORTANT LIMITATIONS
- This is a local-device PWA. Guest submissions are visible to Admin only when both modes use the same browser/device storage. It does not send requests to a different phone and has no shared cloud database.
- Admin Mode is not password protected. Anyone who can open the app can choose Admin Mode; do not treat this as secure access control.
- Smart scanner recognition requires internet on first use and supports only the listed COCO-SSD object classes. Counts are estimates and require human confirmation.
- The package has not been live-tested on the school's deployment or every Android device.

VERSION 9 — BORROWING, REPAIR, SCANNER & REPORTS UPDATE
- Individual borrowing records are created for approved Guest borrowing requests and direct Admin checkouts. Each record tracks borrower, item, issued quantity, outstanding quantity, borrowed date, due date, status, and return history.
- Partial returns update both the individual record and inventory balances. A fully returned record is marked Returned; a partially returned record remains active.
- Overdue status is calculated from the due date while any quantity remains outstanding. Admin can record returns and extend due dates.
- Repair management creates a detailed record when an Admin sends stock to repair: issue, quantity, assigned technician/office, estimated cost, notes, and completion details. Completing a repair returns the repaired quantity to Available.
- Smart Item Scanner supports separate Take Photo and Upload Photo(s) controls, scans up to 20 images per batch, shows per-photo detections, and allows manual quantity correction.
- The scanner warns when a matching item already exists in the selected location. No quantity is saved until an Admin explicitly confirms; a second confirmation is shown when a duplicate may be updated.
- Reports now record report type, priority, related item, date, and details. CSV exports are available for reports, borrowing records, repair records, transaction history, and inventory.
- JSON backup version 9 includes inventory, requests, reports, transaction history, individual borrowing records, repair records, and settings. Restore accepts earlier v8-style backups; older backups simply contain no individual loan/repair records.
- Transaction history can be filtered. Service worker caches the app shell for offline access after the first successful load.

IMPORTANT VERSION 9 NOTES
- Like earlier versions, all records are stored in the current browser/device. There is no cloud database or cross-device synchronization.
- Borrowing/repair records created after installing v9 are individually tracked. Any quantities already marked Borrowed or Repair in a previous v8 inventory will remain in inventory totals but will not automatically be assigned invented borrower/repair details.
- Smart recognition still uses the COCO-SSD general object classes. Recognition is limited and counts are estimates; it cannot verify exact school-item subtypes. The TensorFlow libraries/model need an internet connection on first use.
- Admin Mode is still not password-protected. Anyone who can open the app can select Admin Mode. Do not store confidential records on an untrusted device.
- This package has passed a JavaScript syntax check and static package checks, but has not been live-tested on the school's deployed website or every Android device.

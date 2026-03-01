# Table to CSV Exporter

A Chrome extension (Manifest V3) that **finds HTML tables** on the current page and **exports them to CSV**. You can pick the delimiter and choose whether to add a UTF-8 BOM (handy for Excel).

## Install (development)

1. Open Chrome → `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select the `table-to-csv` folder

The extension appears in the toolbar. For Chrome Web Store you’ll need to add icons (e.g. in the `icons/` folder).

## How to use

1. Open a page that has at least one `<table>` (e.g. a Wikipedia article or any site with tables).
2. Click the extension icon.
3. You’ll see the list of detected tables (Table 1, Table 2, … with row × column counts).
4. Choose the **delimiter** (comma or semicolon) and the **UTF-8 BOM (Excel)** option if you need it.
5. Click **Export to CSV** — the file is downloaded (filename is based on the page title).

## Permissions

| Permission  | Why it’s used |
|------------|----------------|
| `activeTab` | Access to the page only when the popup is open. |
| `scripting` | Injects the detection/export script only when you use the extension. |
| `storage`   | Saves your preferences (delimiter, BOM) locally. |
| `downloads` | Saves the generated CSV file to your machine. |

No data is sent to any server. For a full compliance checklist and publishing steps, see the verification and deliverables guide in this project.

# TIN Check

Independent guide to BIR TIN verification. Open [the guide](https://carlandreyag-hash.github.io/BIR/) or open index.html locally. Only ORUS provides verification results.

## Optional Paste Helper for desktop Edge and Chrome

[Download version 1.3.0](https://github.com/carlandreyag-hash/BIR/raw/refs/heads/main/paste-helper-1.3.0.zip) and extract the ZIP to a permanent folder. Alternatively, use the paste-helper directory from this repository.

1. In the browser you use for ORUS, open `edge://extensions/` or `chrome://extensions/`.
2. Enable Developer mode and choose Load unpacked. Select the folder containing manifest.json.
3. Refresh the [ORUS verification page](https://orus.bir.gov.ph/search/tinverification) in the same browser. Look for **Paste details · v1.3**.

Paste nine digits in a TIN box. Paste **Last, First, Middle** into First Name. Without commas the helper assumes the final two words are the middle name and surname. Use the helper panel for dates in MM/DD/YYYY format. Review every field. Live form changes can affect compatibility.

## Privacy

The optional extension runs on orus.bir.gov.ph to detect the verification page. It processes pasted text locally and places the values in the ORUS form, where the website can access them. It has no analytics, persistent data storage, or separate backend. It does not submit the form. Clear the helper and reset the ORUS form before switching people.

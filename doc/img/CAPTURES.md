# Captures to add

Images the documentation pages reference and that are still to be taken.
Paths are relative to `doc/img/`.

While a file listed here is missing, `scripts/check_doc_images.py` reports its
references as PENDING instead of failing (`--strict` makes them fail). Remove
a line once its capture is in the repository.

The `<device>_zones.png` images are drawn by `scripts/gen_zones.py` over a
capture of the whole card, once the rectangles of the device are filled in its
`ZONE_SETS`; the `zone_N.png` ones are the crops of those zones.

Nothing is missing for now. For a new one, add a section named after the
device, with a table of the files and of the section showing each of them.

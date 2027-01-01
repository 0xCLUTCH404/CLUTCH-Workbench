# Local reference catalog (SecLists compatible)

This optional tool inventories locally installed reference libraries, including [SecLists](https://github.com/danielmiessler/SecLists), without copying or exposing entries. It is not a scanner, password testing utility, downloader or exploit runner. No connections are made.

## Run

The packaged Windows executable can open the offline catalog with `CLUTCH-Workbench.exe --reference-catalog` (PowerShell: `.\\CLUTCH-Workbench.exe --reference-catalog`). It opens a Tk window instead of starting the local browser server. From source, Python 3.10+ and Tk are required:

```sh
python scripts/seclists_catalog.py --gui
python scripts/seclists_catalog.py "/path/to/local/reference-folder"
python scripts/seclists_catalog.py "/path/to/local/reference-folder" --query notes --category examples
python -m unittest discover -s tests -p test_seclists_catalog.py -v
```

Set `SECLISTS_PATH` to an existing local directory if desired; Linux also recognizes `/usr/share/seclists`. An explicit directory overrides the suggestion. Select only a trusted, stable folder dedicated to your authorized assessment references; do not select a whole disk or home folder.

JSON output contains relative filenames, categories, sizes and SHA-256, with duplicate file references. It never outputs file contents. Export an inventory from the desktop or redirect CLI output outside the selected folder; use `--baseline previous.json` with the same filters to check changes. A locally generated digest cannot prove upstream authenticity. Compare against a separately verified reference; provenance is explicitly unverified. Review file names before sharing reports.

## Boundaries

The tool skips hidden entries, links/reparse points, unsupported extensions and files over 32 MiB; it limits the inventory to 2,000 files, 10,000 inspected entries and 256 MiB read. Use smaller category directories or filters for large libraries. Reports mark incomplete results; comparison refuses incomplete catalogs. The inventory is not atomic; do not scan folders concurrently modified by an untrusted process. Duplicate detection is by whole-file hash; no files are removed or modified. The JSON manifest is the portable local record, not an automatically refreshed cache.

SecLists is a separate upstream project distributed under its own license; this integration does not redistribute its contents. Obtain resources directly from upstream and review applicable notices. The alternate catalog mode never starts the local server and does not change the default application behavior.

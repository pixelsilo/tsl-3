# prototype/tour/

## Purpose

`import_tour.py` reads a published 3D Vista tour and rebuilds what the native street view needs: panoramas, walking links, plot hotspots and start directions. It copies the cube tiles as same-origin JPGs.

## Ownership

- `import_tour.py`: the only file here.

## Local Contracts

- **Usage:** `python -I import_tour.py <tour base url> <out dir> <start label | first> [--depth N] [--all]`
  - `first` starts at the tour's own first viewpoint, the first item in `mainPlayList`.
  - `--all` imports every panorama.
- **Input:** the tour's `script_general.js`. The script parses the `"definitions"` array as JSON after turning `trans('…')` calls into strings.
- **Output:** `<out>/street.json` with `{start, panos:[{id,label,yaw,pitch,levels,links,plots}]}`, plus tile files `st_<id>_<face>_<level>_<row>_<col>.jpg`.
  - `id` is the first segment of 3D Vista's panorama id, lowercased, so re-imports line up with earlier files.
  - Level 0 is the largest.
- **Plot hotspots:** taken from overlay areas whose click posts `relopen` with `/plot/<n>`.
- **Walking links:** taken from `adjacentPanoramas`, with each overlay's pitch.
- **Re-runs:** tiles already on disk are skipped, so a re-run resumes. The host drops connections under load, so downloads retry with back-off on 6 threads.

## Work Guidance

- Tidywork's tour host sends no CORS headers, so tiles must be copied and served from the site's own origin.
- Marzipano needs each cube level to be a whole multiple of the one below. The viewer skips the 1024 level (between 512 and 1536). The importer still downloads it.

## Verification

- Check the summary printed at the end (panorama count, tiles, links per viewpoint).
- In the site, walk links and open `#/street/<n>` for plots, and check the browser console.

## Child DOX Index

None.

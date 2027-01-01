# Lake lines

Line art for the visual refresh (`brief.md` §5.2). The lakes are not named here or anywhere else in this repo (`decisions.md` 2026-12-29). Decoration only, not for navigation.

**Where the lines come from**
- All three shorelines: the USGS National Hydrography Dataset, public domain.
- Lake 1's depths: a United States government survey map printed in 1914. Its copyright has expired.
- Lakes 2 and 3's depths: NOAA Office of Coast Survey chart data (https://nauticalcharts.noaa.gov).

**What is measured and what is filled in.** Lake 1's lines at 10, 25, 50 and 60 ft follow the printed ones, moved slightly to fit today's shoreline. The old map has no depth lines beyond the causeway, so that end is empty. Lakes 2 and 3 have charted lines only down to 18 ft; the deeper ones are calculated from NOAA's depth readings. Every other line is calculated between measured depths. All of them are smoothed, and small inlets are left out.

The files hold no coordinates, only shapes 1,000 units long.

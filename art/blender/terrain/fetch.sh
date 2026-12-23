#!/bin/sh
# Downloads the free sources of the ground into a folder: sh art/blender/terrain/fetch.sh <folder>
# Heights: ETOPO1, NOAA (may be used and redistributed for free). Colours: Blue Marble Next Generation, NASA.
set -eu
cd "$1"
heights=https://coastwatch.pfeg.noaa.gov/erddap/griddap/etopo180.nc
curl -gfsS -o etopo-arg.nc "$heights?altitude%5B(-58):1:(-19)%5D%5B(-80):1:(-50)%5D"
curl -gfsS -o etopo-sa.nc "$heights?altitude%5B(-60):2:(16)%5D%5B(-94):2:(-32)%5D"
colours="https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&REQUEST=GetMap&VERSION=1.1.1&LAYERS=BlueMarble_NextGeneration&SRS=EPSG:4326&FORMAT=image/jpeg&TIME=2004-12-01"
curl -fsS -o bm-arg.jpg "$colours&BBOX=-80,-58,-50,-19&WIDTH=3600&HEIGHT=4680"
curl -fsS -o bm-sa.jpg "$colours&BBOX=-94,-60,-32,16&WIDTH=2976&HEIGHT=3648"

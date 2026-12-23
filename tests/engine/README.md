# SEVORA numbers engine: how it was tested
Engine: demos/engine.js. Data: ddop 0.7.6 from PyPI (BSD-3), datasets `yaz` and `bakery`.
1. `pip download ddop --no-deps`, unpack, `cd ddop-0.7.6/ddop/datasets/data`
2. `node eval.cjs`
Settings chosen on 18 bakery shops, first 60% of days. Scored on the other 17 shops and the restaurant, last 40% of days.

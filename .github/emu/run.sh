# Records the emulator's speaker while the probe taps a sound, for each mode.
for m in current nomedia; do
  parec -d rec.monitor --file-format=wav --rate=48000 --channels=2 "$m.wav" &
  REC=$!
  sleep 1
  node .github/emu/probe.js "$m" | tee -a probe.txt
  kill $REC; sleep 1
  echo "== $m.wav"; sox "$m.wav" -n stat 2>&1 | grep -E 'Length|RMS'
done

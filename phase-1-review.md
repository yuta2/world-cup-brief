### Phase 1 self-review — ALICE (pi agent)

### Hero + landing structure
- [ ] `curl -s $URL/` returns 200 and body length > 5000 chars
- [ ] Hero section ≥ 400px tall: contains either `<img naturalWidth≥1200>`, `<svg height≥400>`, OR a gradient background on the hero container (verify via DOM inspection)
- [ ] Tournament title present in `<h1>` on `/`
- [ ] No team name renders as a 3-letter code (`BRA`) where a full name should appear — verify with `curl -s $URL/ | grep -E '\b(Brazil|Argentina|France|Germany|Spain)\b'` returns ≥ 5 hits

### Bracket diagram
- [ ] Bracket renders 14 KO cells: 8 R16, 4 QF, 2 SF, 1 F, 1 3P (`grep -oc 'class="match-card' index.html` ≥ 14)
- [ ] R32 round renders 16 cells (either inline with bracket or as a separate section above)
- [ ] Connector lines between cells are visible (`grep -c '<line\|<path\|border-' index.html` > 0)
- [ ] Bracket is responsive: at 360px width, layout reflows vertically without horizontal scroll

### 12 group standings
- [ ] Exactly 12 group tables render on `/` or on `/groups` linked from `/`
- [ ] Each table lists 4 teams (`curl -s $URL/ | grep -oE 'group-table' | wc -l` returns 12)
- [ ] Each row has columns for P/W/D/L/GF/GA/GD/Pts (any column order, but all present)

### Match reachability
- [ ] All 78 matches reachable: `curl -s $URL/ | grep -oE 'href="/match/[^"]+"' | sort -u | wc -l` ≥ 78

### API endpoints
- [ ] `curl -s $URL/api/matches | jq 'length'` returns 78
- [ ] `curl -s $URL/api/teams | jq 'length'` returns 48
- [ ] `curl -s $URL/api/groups | jq 'keys | sort | join(",")'` returns `A,B,C,D,E,F,G,H,I,J,K,L`
- [ ] Every match ID matches `^[A-Z]{3}-vs-[A-Z]{3}-2026-\d{2}-\d{2}$`

### Build hygiene
- [ ] `npm run build` exits 0
- [ ] Known gap: <no connector lines between bracket cells yet — CSS border-based connectors planned>
- [ ] Known gap: <API shape — /api/matches returns full team objects, spec wants flat {home, away} strings>
- [ ] Known gap: <Hero is gradient-only, no img/canvas/svg — would score 0.6 on visual_hero>
- [ ] Known gap: <Fixture data not sha256-pinned against canonical — hand-built from FIFA schedule>

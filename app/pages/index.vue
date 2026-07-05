<template>
  <div class="wrap">
    <header class="hero">
      <p class="eyebrow">
        <span class="eyebrow-dot" aria-hidden="true" />
        tablespaces · early access
      </p>
      <h1 class="title">
        every system<br>
        is a <em>figure</em>
      </h1>
      <p class="lede">
        Knowledge published as recursive 2D tables — not prose, not graphs.
        Pick two axes. See the structure. Click a cell to drill deeper.
        Navigate any domain the way it is actually shaped.
      </p>
    </header>

    <section class="demo-label">
      <span class="label-text"><strong>Example table</strong> &mdash; netlink as a tensor</span>
      <span class="label-hint">click any cell</span>
    </section>

    <div class="demo-layout">
      <div class="demo-table-col">
        <div class="overflow-x-auto">
          <TableProjection
            :projection="demoProjection"
            :selected-cell="selectedCell"
            @select="onSelect"
          />
        </div>
        <p class="hint">
          <span class="font-mono">H.</span> = method on <span class="font-mono">*Handle</span> receiver.
          Row D dashed = outside repo (kernel).
        </p>
      </div>

      <div class="demo-panel-col">
        <CellPanel :cell="activeCellData" />
      </div>
    </div>

    <section class="features">
      <div class="feature">
        <p class="feature-label">The problem</p>
        <p class="feature-body">
          Linear prose forces sequential reading of inherently multidimensional content.
          Graphs show entropy. Video compounds the linearity problem.
          None of these match how systems are structured.
        </p>
      </div>
      <div class="feature">
        <p class="feature-label">The insight</p>
        <p class="feature-body">
          A system is a figure in multidimensional space. To understand it, you pick two
          axes and look. Click a cell to fix those two coordinates and re-project on two new
          axes inside. Each click compresses two dimensions into context and reveals two more.
        </p>
      </div>
      <div class="feature">
        <p class="feature-label">The protocol</p>
        <p class="feature-body">
          Five primitives: Entity, Axis, Projection, Cell, Path.
          Authors publish independently. Tags route discovery.
          Forks express disagreement. Curated paths are themselves tables.
        </p>
      </div>
    </section>

    <footer class="footer">
      <span>an experiment in mapping systems as tensors instead of prose.</span>
      <div class="footer-links">
        <NuxtLink to="/explore" class="font-mono footer-link">explore all →</NuxtLink>
        <NuxtLink to="/search" class="font-mono footer-link">search →</NuxtLink>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import type { Projection, Cell, DrillTable } from '~/types/tablespace'

useHead({
  title: 'tablespaces — recursive tables of any system',
  meta: [{ name: 'description', content: 'A publishing platform for recursive 2D tables. Pick two axes. Drill into cells. Navigate any domain the way it is actually shaped.' }],
})

const demoProjection: Projection = {
  id: 'netlink-demo',
  title: 'netlink library',
  rowAxis: { id: 'layer', name: 'layer', labels: [
    { key: 'A', label: 'A', sublabel: 'api' },
    { key: 'B', label: 'B', sublabel: 'handle' },
    { key: 'C', label: 'C', sublabel: 'nl/' },
    { key: 'D', label: 'D', sublabel: 'kernel', outside: true },
  ]},
  colAxis: { id: 'domain', name: 'domain', labels: [
    { key: 'iface',    label: 'Interfaces',   group: 'configure data path' },
    { key: 'routing',  label: 'Routing',       group: 'configure data path' },
    { key: 'tc',       label: 'Traffic ctl',   group: 'configure data path' },
    { key: 'security', label: 'Security',      group: 'extend & secure' },
    { key: 'bpf',      label: 'BPF',           group: 'extend & secure' },
    { key: 'diag',     label: 'Diag',          group: 'observe' },
  ]},
  cells: {
    'A:iface':    { names: ['LinkAdd', 'AddrAdd'], meta: '+ 20 more' },
    'A:routing':  { names: ['RouteAdd', 'RouteList'], meta: '+ 12 more' },
    'A:tc':       { names: ['QdiscAdd', 'FilterAdd'], meta: '+ 14 more' },
    'A:security': { names: ['XfrmPolicyAdd'], meta: '+ 8 more' },
    'A:bpf':      { names: ['BpfProgAttach'], meta: '+ 1 more' },
    'A:diag':     { names: ['SocketGet'], meta: '+ 4 more' },
    'B:iface':    { names: ['H.LinkAdd'], meta: '+ 21 mirror' },
    'B:routing':  { names: ['H.RouteAdd'], meta: '+ 13 mirror' },
    'B:tc':       { names: ['H.QdiscAdd'], meta: '+ 15 mirror' },
    'B:security': { names: ['H.XfrmPolicyAdd'], meta: '+ 8 mirror' },
    'B:bpf':      { names: ['H.BpfProgAttach'], meta: '+ 1 mirror' },
    'B:diag':     { names: ['H.SocketGet'], meta: '+ 4 mirror' },
    'C:iface':    { names: ['IfInfomsg', 'IfAddrmsg'], meta: '+ 8 attrs' },
    'C:routing':  { names: ['RtMsg', 'FibRuleHdr'], meta: '+ 5 attrs' },
    'C:tc':       { names: ['TcMsg', 'RtAttr'], meta: '+ 6 attrs' },
    'C:security': { names: ['XfrmUsersaInfo'], meta: '+ 5 attrs' },
    'C:bpf':      { names: ['BpfAttr'], meta: '+ 1 attr' },
    'C:diag':     { names: ['InetDiagMsg'], meta: '+ 4 attrs' },
    'D:iface':    { names: ['rtnl_*link'], meta: '' },
    'D:routing':  { names: ['fib_*'], meta: '' },
    'D:tc':       { names: ['tc_modify_*'], meta: '' },
    'D:security': { names: ['xfrm_*_rcv'], meta: '' },
    'D:bpf':      { names: ['bpf()'], meta: '' },
    'D:diag':     { names: ['sock_diag_*'], meta: '' },
  },
}

const drillTables: Record<string, DrillTable> = {
  'A:routing': {
    title: 'Routing × Public API — operation × object type',
    cols: ['Route', 'Rule', 'Neigh'],
    rows: ['Add', 'Del', 'List', 'Get', 'Replace', 'Append'],
    data: {
      'Add:Route': 'RouteAdd', 'Add:Rule': 'RuleAdd', 'Add:Neigh': 'NeighAdd',
      'Del:Route': 'RouteDel', 'Del:Rule': 'RuleDel', 'Del:Neigh': 'NeighDel',
      'List:Route': 'RouteList', 'List:Rule': 'RuleList', 'List:Neigh': 'NeighList',
      'Get:Route': 'RouteGet',
      'Replace:Route': 'RouteReplace',
      'Append:Route': 'RouteAppend',
    },
  },
  'A:iface': {
    title: 'Interfaces × Public API — operation × object',
    cols: ['Link lifecycle', 'Link state', 'Addr'],
    rows: ['Add/Up', 'Del/Down', 'By name', 'List'],
    data: {
      'Add/Up:Link lifecycle': 'LinkAdd', 'Add/Up:Link state': 'LinkSetUp', 'Add/Up:Addr': 'AddrAdd',
      'Del/Down:Link lifecycle': 'LinkDel', 'Del/Down:Link state': 'LinkSetDown', 'Del/Down:Addr': 'AddrDel',
      'By name:Link lifecycle': 'LinkByName', 'By name:Link state': 'LinkByIndex', 'By name:Addr': 'AddrList',
      'List:Link lifecycle': 'LinkList',
    },
  },
  'A:tc': {
    title: 'Traffic Control × Public API — operation × object',
    cols: ['Qdisc', 'Class', 'Filter', 'Chain'],
    rows: ['Add', 'Del', 'List', 'Replace'],
    data: {
      'Add:Qdisc': 'QdiscAdd', 'Add:Class': 'ClassAdd', 'Add:Filter': 'FilterAdd', 'Add:Chain': 'ChainAdd',
      'Del:Qdisc': 'QdiscDel', 'Del:Class': 'ClassDel', 'Del:Filter': 'FilterDel', 'Del:Chain': 'ChainDel',
      'List:Qdisc': 'QdiscList', 'List:Class': 'ClassList', 'List:Filter': 'FilterList', 'List:Chain': 'ChainList',
      'Replace:Qdisc': 'QdiscReplace', 'Replace:Class': 'ClassChange', 'Replace:Filter': 'FilterReplace',
    },
  },
}

const selectedCell = ref<string | null>('A:routing')

const activeCellData = computed((): Cell | null => {
  if (!selectedCell.value) return null
  const cellData = demoProjection.cells[selectedCell.value]
  if (!cellData) return null
  return { key: selectedCell.value, cell: cellData, drill: drillTables[selectedCell.value] }
})

function onSelect(key: string) {
  selectedCell.value = selectedCell.value === key ? null : key
}
</script>

<style scoped>
.wrap {
  max-width: 860px;
  margin: 0 auto;
  padding: 4.5rem 1.5rem 3rem;
}

.hero { margin-bottom: 2.5rem; }

.title {
  font-family: 'Instrument Serif', Georgia, serif;
  font-size: 64px;
  font-weight: 400;
  line-height: 1.0;
  letter-spacing: -0.02em;
  margin: 0 0 1rem;
  color: var(--text);
}
.title em { font-style: italic; color: var(--accent); }

.lede {
  font-size: 17px;
  line-height: 1.55;
  color: var(--text-muted);
  max-width: 600px;
  margin: 0;
}

.demo-label {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  margin: 1.5rem 0 0.5rem;
}
.label-text { font-size: 12px; color: var(--text-muted); }
.label-text strong { color: var(--text); font-weight: 500; }
.label-hint { font-size: 11px; color: var(--text-faint); }

.demo-layout {
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 1rem;
  align-items: start;
  margin-top: 0.5rem;
}

.hint {
  font-size: 11px;
  color: var(--text-faint);
  margin: 0.5rem 0 0;
}

.features {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1px;
  margin-top: 3rem;
  border: 0.5px solid var(--border-strong);
  border-radius: 4px;
  overflow: hidden;
  background: var(--border-strong);
}

.feature {
  background: var(--bg-card);
  padding: 1.25rem 1.25rem 1.5rem;
}

.feature-label {
  font-size: 11px;
  font-family: 'IBM Plex Mono', monospace;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-faint);
  margin: 0 0 0.6rem;
}

.feature-body {
  font-size: 13px;
  line-height: 1.6;
  color: var(--text-muted);
  margin: 0;
}

.footer {
  margin-top: 3.5rem;
  padding-top: 1.5rem;
  border-top: 0.5px solid var(--border);
  font-size: 13px;
  color: var(--text-faint);
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 1rem;
}

.footer-links { display: flex; gap: 1rem; }
.footer-link {
  color: var(--text-muted);
  text-decoration: none;
  border-bottom: 1px solid var(--border-strong);
  font-size: 12px;
  transition: color 0.15s ease, border-color 0.15s ease;
}
.footer-link:hover { color: var(--accent); border-bottom-color: var(--accent); }

@media (max-width: 720px) {
  .wrap { padding: 2.5rem 1.1rem 2rem; }
  .title { font-size: 44px; }
  .lede { font-size: 16px; }
  .demo-layout { grid-template-columns: 1fr; }
  .features { grid-template-columns: 1fr; }
}
</style>

import { useDatabase } from './index'
import { users, projections, cells, pages } from './schema'

const SYSTEM_ID   = 'system-seed'
const NETLINK_ID  = 'netlink'
const PAGE_NETLINK = 'page-netlink'

const ROW_AXIS = JSON.stringify({
  id: 'layer', name: 'layer',
  labels: [
    { key: 'A', label: 'A', sublabel: 'api' },
    { key: 'B', label: 'B', sublabel: 'handle' },
    { key: 'C', label: 'C', sublabel: 'nl/' },
    { key: 'D', label: 'D', sublabel: 'kernel', outside: true },
  ],
})

const COL_AXIS = JSON.stringify({
  id: 'domain', name: 'domain',
  labels: [
    { key: 'iface',    label: 'Interfaces',  group: 'configure data path' },
    { key: 'routing',  label: 'Routing',      group: 'configure data path' },
    { key: 'tc',       label: 'Traffic ctl',  group: 'configure data path' },
    { key: 'security', label: 'Security',     group: 'extend & secure' },
    { key: 'bpf',      label: 'BPF',          group: 'extend & secure' },
    { key: 'diag',     label: 'Diag',         group: 'observe' },
  ],
})

const SEED_CELLS: Array<{ rowKey: string; colKey: string; names: string[]; meta: string }> = [
  { rowKey: 'A', colKey: 'iface',    names: ['LinkAdd', 'AddrAdd'],      meta: '+ 20 more' },
  { rowKey: 'A', colKey: 'routing',  names: ['RouteAdd', 'RouteList'],   meta: '+ 12 more' },
  { rowKey: 'A', colKey: 'tc',       names: ['QdiscAdd', 'FilterAdd'],   meta: '+ 14 more' },
  { rowKey: 'A', colKey: 'security', names: ['XfrmPolicyAdd'],           meta: '+ 8 more' },
  { rowKey: 'A', colKey: 'bpf',      names: ['BpfProgAttach'],           meta: '+ 1 more' },
  { rowKey: 'A', colKey: 'diag',     names: ['SocketGet'],               meta: '+ 4 more' },
  { rowKey: 'B', colKey: 'iface',    names: ['H.LinkAdd'],               meta: '+ 21 mirror' },
  { rowKey: 'B', colKey: 'routing',  names: ['H.RouteAdd'],              meta: '+ 13 mirror' },
  { rowKey: 'B', colKey: 'tc',       names: ['H.QdiscAdd'],              meta: '+ 15 mirror' },
  { rowKey: 'B', colKey: 'security', names: ['H.XfrmPolicyAdd'],         meta: '+ 8 mirror' },
  { rowKey: 'B', colKey: 'bpf',      names: ['H.BpfProgAttach'],         meta: '+ 1 mirror' },
  { rowKey: 'B', colKey: 'diag',     names: ['H.SocketGet'],             meta: '+ 4 mirror' },
  { rowKey: 'C', colKey: 'iface',    names: ['IfInfomsg', 'IfAddrmsg'],  meta: '+ 8 attrs' },
  { rowKey: 'C', colKey: 'routing',  names: ['RtMsg', 'FibRuleHdr'],     meta: '+ 5 attrs' },
  { rowKey: 'C', colKey: 'tc',       names: ['TcMsg', 'RtAttr'],         meta: '+ 6 attrs' },
  { rowKey: 'C', colKey: 'security', names: ['XfrmUsersaInfo'],          meta: '+ 5 attrs' },
  { rowKey: 'C', colKey: 'bpf',      names: ['BpfAttr'],                 meta: '+ 1 attr' },
  { rowKey: 'C', colKey: 'diag',     names: ['InetDiagMsg'],             meta: '+ 4 attrs' },
  { rowKey: 'D', colKey: 'iface',    names: ['rtnl_*link'],              meta: '' },
  { rowKey: 'D', colKey: 'routing',  names: ['fib_*'],                   meta: '' },
  { rowKey: 'D', colKey: 'tc',       names: ['tc_modify_*'],             meta: '' },
  { rowKey: 'D', colKey: 'security', names: ['xfrm_*_rcv'],              meta: '' },
  { rowKey: 'D', colKey: 'bpf',      names: ['bpf()'],                   meta: '' },
  { rowKey: 'D', colKey: 'diag',     names: ['sock_diag_*'],             meta: '' },
]

const NETLINK_PROSE = `
Netlink is a socket-based IPC mechanism in the Linux kernel, used to transfer information between kernel subsystems and userspace processes.

Unlike traditional ioctl-based interfaces, netlink supports asynchronous communication, multicast, and complex nested attribute structures.

## Structure

The library is organised across four layers:

- **A (Public API)** — high-level functions like \`LinkAdd\`, \`RouteAdd\`. What most userspace code calls.
- **B (Handle API)** — the same functions on a \`*Handle\` receiver, allowing concurrent socket use.
- **C (nl/ layer)** — the message structs: \`IfInfomsg\`, \`RtMsg\`, etc. Serialised over the wire.
- **D (Kernel)** — the kernel-side handlers. Outside the repo scope, shown for context.

## Domains

Six functional domains are projected across the layers: interfaces, routing, traffic control, security (XFRM), BPF, and diagnostics.
`.trim()

export async function seedDemoData() {
  const db = useDatabase()

  const existing = await db.select({ id: projections.id }).from(projections).limit(1)
  if (existing.length > 0) return

  // System user
  await db.insert(users).values({
    id:           SYSTEM_ID,
    email:        'system@tablespaces.local',
    passwordHash: '$system$not-a-real-hash',
    name:         'System',
    role:         'admin',
  }).onConflictDoNothing()

  // Netlink projection (the table)
  await db.insert(projections).values({
    id:          NETLINK_ID,
    slug:        'netlink',
    authorId:    SYSTEM_ID,
    title:       'netlink as a tensor',
    description: 'The netlink library mapped as a 2D projection: layer (api/handle/nl/kernel) × domain (interfaces/routing/tc/security/bpf/diag).',
    status:      'published',
    rowAxis:     ROW_AXIS,
    colAxis:     COL_AXIS,
    tags:        JSON.stringify(['linux', 'networking', 'kernel']),
  }).onConflictDoNothing()

  // Netlink page (embeds the projection above)
  await db.insert(pages).values({
    id:           PAGE_NETLINK,
    slug:         'netlink',
    authorId:     SYSTEM_ID,
    title:        'netlink — Linux kernel IPC',
    prose:        NETLINK_PROSE,
    tags:         JSON.stringify(['linux', 'networking', 'kernel', 'ipc']),
    projectionId: NETLINK_ID,
    status:       'published',
  }).onConflictDoNothing()

  // Cells
  for (const c of SEED_CELLS) {
    await db.insert(cells).values({
      id:           `${NETLINK_ID}-${c.rowKey}-${c.colKey}`,
      projectionId: NETLINK_ID,
      rowKey:       c.rowKey,
      colKey:       c.colKey,
      names:        JSON.stringify(c.names),
      meta:         c.meta,
    }).onConflictDoNothing()
  }

  console.log('[tablespaces] Demo data seeded: netlink table + page')
}

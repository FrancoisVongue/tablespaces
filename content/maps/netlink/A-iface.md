---
cellKey: "A:iface"
map: netlink
title: Interfaces × Public API
---

The interface layer is the most-used part of netlink. It manages the **lifecycle and addressing** of network interfaces — physical, virtual, and tunnel.

`LinkAdd` creates a new interface. The concrete type passed determines what gets created: `&netlink.Veth{}` creates a veth pair, `&netlink.Bridge{}` creates a bridge, `&netlink.Dummy{}` creates a software loopback.

```go
veth := &netlink.Veth{
    LinkAttrs: netlink.LinkAttrs{Name: "veth0"},
    PeerName:  "veth1",
}
err := netlink.LinkAdd(veth)
```

`LinkSetUp` / `LinkSetDown` toggle the operational state. This is separate from existence — a link can exist but be administratively down.

`AddrAdd` assigns an IP address to a link. The address carries a prefix length (CIDR), scope, and flags. Multiple addresses per interface are allowed and common.

The full API surface is larger than it appears: there are also `LinkSetMTU`, `LinkSetMaster`, `LinkSetNsFd` (for moving interfaces between network namespaces), and more. The 20+ count in the cell header reflects this.

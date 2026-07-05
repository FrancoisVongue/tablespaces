---
cellKey: "A:routing"
map: netlink
title: Routing × Public API
---

The routing layer exposes **12 functions** across three object types: `Route`, `Rule`, and `Neigh` (neighbour/ARP). All follow the same CRUD pattern — the uniformity is intentional.

`RouteAdd` is the primary entry point. It takes a `*Route` struct and translates it into an `RTM_NEWROUTE` netlink message. The route is added to the kernel's FIB (Forwarding Information Base).

```go
route := &netlink.Route{
    LinkIndex: link.Attrs().Index,
    Dst:       dst,
    Gw:        gw,
}
err := netlink.RouteAdd(route)
```

`RuleAdd` operates on policy routing rules — these control *which* routing table is consulted for a given packet, before the route lookup itself. Rules sit above routes in the lookup hierarchy.

`NeighAdd` manages the ARP/NDP table: static mappings from IP to MAC address. Useful for containers and overlay networks where dynamic ARP is unreliable.

The drill below shows the full operation × object matrix — notice that `Get` and `Append` only exist for `Route`, not for `Rule` or `Neigh`. The asymmetry reflects kernel semantics, not API design choices.

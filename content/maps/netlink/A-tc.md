---
cellKey: "A:tc"
map: netlink
title: Traffic Control × Public API
---

Traffic control is netlink's most structurally complex domain. It operates on a three-level hierarchy: **Qdisc → Class → Filter**.

A **Qdisc** (queueing discipline) sits on an interface egress or ingress and decides how packets are buffered and scheduled. `htb` (Hierarchical Token Bucket) and `fq_codel` are common choices.

A **Class** lives inside a classful Qdisc like `htb` and carries bandwidth parameters — guaranteed rate, ceiling, burst. Classes form a tree.

A **Filter** matches packets and assigns them to a Class. Filters can match on IP, port, mark, or via a BPF program. `FilterAdd` with a `BpfFilter` is the integration point between the `tc` and `bpf` domains.

```go
qdisc := &netlink.Htb{
    QdiscAttrs: netlink.QdiscAttrs{
        LinkIndex: link.Attrs().Index,
        Handle:    netlink.MakeHandle(1, 0),
        Parent:    netlink.HANDLE_ROOT,
    },
}
netlink.QdiscAdd(qdisc)
```

`ChainAdd` is the newest addition — chains allow ordered filter lookup with a default action, reducing the cost of large filter sets.

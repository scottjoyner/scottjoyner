const GRAPH_FIXTURES = [
  {
    "id": "corroborated",
    "title": "Independent corroboration",
    "expected": "SUPPORTED",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "B",
        "source": "inspection",
        "value": "ready",
        "current": true,
        "cost": 3
      },
      {
        "id": "C",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 1
      }
    ]
  },
  {
    "id": "duplicate",
    "title": "Duplicated evidence",
    "expected": "UNRESOLVED",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 1
      },
      {
        "id": "B",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "C",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 1
      }
    ]
  },
  {
    "id": "conflict",
    "title": "Contradictory evidence",
    "expected": "CONFLICT",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 1
      },
      {
        "id": "B",
        "source": "inspection",
        "value": "ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "C",
        "source": "audit",
        "value": "not-ready",
        "current": true,
        "cost": 3
      }
    ]
  },
  {
    "id": "stale",
    "title": "Stale observation",
    "expected": "SUPPORTED",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "B",
        "source": "inspection",
        "value": "ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "C",
        "source": "audit",
        "value": "not-ready",
        "current": false,
        "cost": 1
      }
    ]
  },
  {
    "id": "negative",
    "title": "Independently refuted",
    "expected": "REFUTED",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "not-ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "B",
        "source": "inspection",
        "value": "not-ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "C",
        "source": "registry",
        "value": "not-ready",
        "current": true,
        "cost": 1
      }
    ]
  },
  {
    "id": "missing",
    "title": "Missing evidence",
    "expected": "UNRESOLVED",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": false,
        "cost": 1
      },
      {
        "id": "B",
        "source": "audit",
        "value": "unrelated",
        "current": true,
        "cost": 2
      }
    ]
  },
  {
    "id": "self-conflict",
    "title": "Inconsistent source",
    "expected": "CONFLICT",
    "records": [
      {
        "id": "A",
        "source": "registry",
        "value": "ready",
        "current": true,
        "cost": 1
      },
      {
        "id": "B",
        "source": "registry",
        "value": "not-ready",
        "current": true,
        "cost": 2
      },
      {
        "id": "C",
        "source": "inspection",
        "value": "ready",
        "current": true,
        "cost": 1
      }
    ]
  }
];
if(typeof module!=="undefined")module.exports=GRAPH_FIXTURES;

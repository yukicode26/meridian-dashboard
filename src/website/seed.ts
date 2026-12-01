import type { Invoice } from './model';
export const AS_OF = '2026-11-30';
export const clients = [
  {
    "id": "client-1",
    "name": "Client Aster"
  },
  {
    "id": "client-2",
    "name": "Client Cove"
  },
  {
    "id": "client-3",
    "name": "Client Kestrel"
  },
  {
    "id": "client-4",
    "name": "Client Lumen"
  },
  {
    "id": "client-5",
    "name": "Client Morrow"
  }
];
export const seed: Invoice[] = [
  {
    "id": "INV-601",
    "issuedOn": "2026-06-03",
    "dueOn": "2026-06-18",
    "amountCents": 480000,
    "receivedCents": 480000,
    "state": "issued",
    "clientId": "client-1"
  },
  {
    "id": "INV-602",
    "issuedOn": "2026-06-17",
    "dueOn": "2026-07-01",
    "amountCents": 960000,
    "receivedCents": 960000,
    "state": "issued",
    "clientId": "client-2"
  },
  {
    "id": "INV-703",
    "issuedOn": "2026-07-03",
    "dueOn": "2026-07-17",
    "amountCents": 320000,
    "receivedCents": 320000,
    "state": "issued",
    "clientId": "client-3"
  },
  {
    "id": "INV-704",
    "issuedOn": "2026-07-20",
    "dueOn": "2026-08-03",
    "amountCents": 750000,
    "receivedCents": 750000,
    "state": "issued",
    "clientId": "client-4"
  },
  {
    "id": "INV-805",
    "issuedOn": "2026-08-05",
    "dueOn": "2026-08-19",
    "amountCents": 640000,
    "receivedCents": 640000,
    "state": "issued",
    "clientId": "client-1"
  },
  {
    "id": "INV-806",
    "issuedOn": "2026-08-22",
    "dueOn": "2026-09-05",
    "amountCents": 1120000,
    "receivedCents": 560000,
    "state": "issued",
    "clientId": "client-5"
  },
  {
    "id": "INV-907",
    "issuedOn": "2026-09-04",
    "dueOn": "2026-09-18",
    "amountCents": 580000,
    "receivedCents": 580000,
    "state": "issued",
    "clientId": "client-2"
  },
  {
    "id": "INV-908",
    "issuedOn": "2026-09-21",
    "dueOn": "2026-10-05",
    "amountCents": 840000,
    "receivedCents": 840000,
    "state": "issued",
    "clientId": "client-3"
  },
  {
    "id": "INV-1009",
    "issuedOn": "2026-10-05",
    "dueOn": "2026-10-19",
    "amountCents": 420000,
    "receivedCents": 0,
    "state": "issued",
    "clientId": "client-4"
  },
  {
    "id": "INV-1010",
    "issuedOn": "2026-10-25",
    "dueOn": "2026-11-08",
    "amountCents": 900000,
    "receivedCents": 900000,
    "state": "issued",
    "clientId": "client-5"
  },
  {
    "id": "INV-1111",
    "issuedOn": "2026-11-09",
    "dueOn": "2026-11-23",
    "amountCents": 360000,
    "receivedCents": 0,
    "state": "issued",
    "clientId": "client-1"
  },
  {
    "id": "INV-1112",
    "issuedOn": "2026-11-20",
    "dueOn": "2026-12-04",
    "amountCents": 680000,
    "receivedCents": 0,
    "state": "issued",
    "clientId": "client-2"
  },
  {
    "id": "INV-1113",
    "issuedOn": "2026-11-25",
    "dueOn": "2026-12-09",
    "amountCents": 250000,
    "receivedCents": 0,
    "state": "draft",
    "clientId": "client-3"
  },
  {
    "id": "INV-1114",
    "issuedOn": "2026-11-28",
    "dueOn": "2026-12-12",
    "amountCents": 510000,
    "receivedCents": 0,
    "state": "issued",
    "clientId": "client-5"
  }
];

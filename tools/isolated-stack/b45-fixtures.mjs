// B4+B5 isolated-stack fixtures through real, supported APIs only. IDs go to fixtures.json; secrets stay in the state dir.
// Run only against tools/Start-IsolatedApplicationStack.ps1 services; the ports below are the disposable stack's.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const STATE =
  process.env.EXITS_ISOLATED_STACK_STATE ??
  path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", ".tmp-isolated-stack");
const PLATFORM = "http://127.0.0.1:6488";
const POS = "http://127.0.0.1:6490";
const MAILPIT = "http://127.0.0.1:25573";
const BUSINESS = "pos.exits.localhost";
const CONSUMER = "one.exits.localhost";
const PASSWORD = fs.readFileSync(path.join(STATE, "shared-test-password"), "utf8").trim();
const INSTALL_ID = "aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee";
const SKU = "B45-SODA";
const SLUG = "b45-synthetic-store";
const CASHIER_EMAIL = "b45.cashier@isolated.exits.localhost";

function secret(name) {
  const file = path.join(STATE, name);
  if (!fs.existsSync(file)) fs.writeFileSync(file, `B45s-${crypto.randomBytes(12).toString("base64url")}9a`);
  return fs.readFileSync(file, "utf8").trim();
}
const CASHIER_PASSWORD = secret("cashier-password");

function req(base, method, p, host, { body, cookie, headers } = {}) {
  const u = new URL(p, base);
  const payload = body === undefined ? undefined : JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const r = http.request(
      { method, hostname: u.hostname, port: u.port, path: u.pathname + u.search,
        headers: { Host: host, Accept: "application/json",
          ...(payload ? { "Content-Type": "application/json" } : {}),
          ...(cookie ? { Cookie: cookie } : {}), ...headers } },
      (res) => { const c = []; res.on("data", (d) => c.push(d)); res.on("end", () => {
        const text = Buffer.concat(c).toString("utf8"); let json = null; try { json = JSON.parse(text); } catch {}
        resolve({ status: res.statusCode, setCookies: [].concat(res.headers["set-cookie"] ?? []), text, json }); }); });
    r.on("error", reject); if (payload) r.write(payload); r.end();
  });
}

function must(r, expected, label) {
  const ok = Array.isArray(expected) ? expected.includes(r.status) : r.status === expected;
  if (!ok) throw new Error(`${label}: HTTP ${r.status} ${r.text.slice(0, 400)}`);
  return r;
}

async function session(username, password, host) {
  const jar = new Map();
  const keep = (sc) => { for (const h of sc) { const [pair] = h.split(";"); const i = pair.indexOf("="); if (i > 0) jar.set(pair.slice(0, i).trim(), pair.slice(i + 1).trim()); } };
  const cookie = () => [...jar].map(([k, v]) => `${k}=${v}`).join("; ");
  keep(must(await req(PLATFORM, "POST", "/api/v1/platform/auth/login", host, { body: { usernameOrEmail: username, password } }), 200, `${username} login on ${host}`).setCookies);
  const t = await req(PLATFORM, "GET", "/api/v1/platform/antiforgery/token", host, { cookie: cookie() });
  keep(t.setCookies);
  const xsrf = t.json?.token ?? "";
  const platform = (m, p, body) => req(PLATFORM, m, p, host, { body, cookie: cookie(), headers: { "X-XSRF-TOKEN": xsrf } });
  const pos = async (orgId, branchId) => {
    const issued = must(await platform("POST", "/api/v1/platform/auth/token", { grantType: "session", organizationId: orgId, productCode: "pinoy-business-pos" }), 200, "product token");
    const bearer = issued.json.accessToken;
    return (m, p, body, extra = {}) => req(POS, m, p, host, { body, cookie: cookie(),
      headers: { Authorization: `Bearer ${bearer}`, "X-Pos-Organization-Id": orgId, "X-Pos-Branch-Id": branchId, ...extra } });
  };
  return { platform, pos };
}

const out = {};
const seed = must(await req(PLATFORM, "GET", "/api/v1/platform/local-validation/seed-identities", BUSINESS), 200, "seed identities").json;
const owner = seed.find((i) => i.username === "sofia.ramos");
const customer = seed.find((i) => i.username === "luis.navarro");
out.consumerOwner = { username: owner.username, userId: owner.userId };
out.linkedCustomer = { username: customer.username, userId: customer.userId };

// 1. Consumer owner starts a business on the Consumer host (Pinoy One contract), trial + POS entitlement.
const consumerOwner = await session(owner.username, PASSWORD, CONSUMER);
const me = must(await consumerOwner.platform("GET", "/api/v1/platform/auth/me"), 200, "owner me").json;
let orgId = (me.organizations ?? me.memberships ?? []).map((o) => o.organizationId ?? o.id).find(Boolean);
if (!orgId) {
  const types = must(await consumerOwner.platform("GET", "/api/v1/personal/onboarding/business-types"), 200, "business types").json;
  const typeList = Array.isArray(types) ? types : types.items ?? [];
  const started = must(await consumerOwner.platform("POST", "/api/v1/personal/start-business", {
    displayName: "B45 Synthetic Store", slug: SLUG, primaryBusinessTypeId: typeList[0].id,
    productCode: "pinoy-business-pos", planKey: "growth", startAsTrial: true, payNow: false,
    contactPhone: "+639170000001", addressLine1: "12 Synthetic Street", city: "Quezon City",
    region: "Metro Manila", postalCode: "1100", countryCode: "PH" }), [200, 201], "start business").json;
  orgId = started.organizationId;
  out.startBusiness = { posEntitlementActivated: started.posEntitlementActivated, subscriptionStatus: started.subscriptionStatus ?? null };
}
out.organizationId = orgId;

// 2. Owner works in Business on the Business host.
const biz = await session(owner.username, PASSWORD, BUSINESS);
const api = biz.platform;
const base = `/api/v1/platform/organizations/${orgId}`;
const branches = must(await api("GET", `${base}/branches`), 200, "branches").json;
const main = branches.find((b) => b.isPrimary) ?? branches[0];
const branchId = main.id;
out.branch = { id: branchId, code: main.code, isPrimary: main.isPrimary };
must(await api("PUT", `${base}/branches/${branchId}`, { name: main.name, addressLine1: "12 Synthetic Street", city: "Quezon City",
  region: "Metro Manila", postalCode: "1100", countryCode: "PH", contactPhone: "+639170000001", timeZoneId: "Asia/Manila" }), 200, "branch details");
const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
  .map((d) => ({ dayOfWeek: d, isClosed: false, isOpen24Hours: true, openTime: null, closeTime: null }));
must(await api("PUT", `${base}/branches/${branchId}/operating-hours`, { days }), 200, "operating hours");
const pre = must(await api("GET", `${base}/branches/${branchId}/fulfillment-readiness`), 200, "readiness").json;
console.log("pre-readiness missing:", JSON.stringify(pre.missingRequirements));
must(await api("PUT", `${base}/branches/${branchId}/fulfillment-settings`, { customerOrderingEnabled: true, pickupEnabled: true, deliveryEnabled: false }), 200, "fulfillment");
const readiness = must(await api("GET", `${base}/branches/${branchId}/fulfillment-readiness`), 200, "readiness").json;
out.storefront = { customerOrderingOperational: readiness.customerOrderingOperational, pickupOperational: readiness.pickupOperational, missing: readiness.missingRequirements };

const devices = must(await api("GET", `${base}/pos-devices`), 200, "devices");
if (!devices.text.includes(INSTALL_ID)) {
  must(await api("POST", `${base}/pos-devices/register`, { branchId, installationDeviceId: INSTALL_ID, friendlyName: "B45 browser", platform: "Browser" }), 200, "device");
}
out.installationDeviceId = INSTALL_ID;

const pos = await biz.pos(orgId, branchId);
if (must(await pos("GET", "/api/v1/pos/registers"), 200, "registers").json.items.length === 0) {
  must(await pos("POST", "/api/v1/pos/registers", { name: "Counter 1" }), 201, "register");
}
let productId = must(await pos("GET", `/api/v1/pos/catalog/products?search=${SKU}`), 200, "products").json.items.find((p) => p.sku === SKU)?.productId;
if (!productId) {
  productId = must(await pos("POST", "/api/v1/pos/catalog/products", { name: "B45 Soda", unitOfMeasure: "Piece", sellingPrice: 25, sku: SKU }), 201, "product").json.productId;
  must(await pos("POST", `/api/v1/pos/inventory/${productId}/enable`, { openingQuantity: 100, unitCost: 12 }, { "Idempotency-Key": `b45-enable-${productId}` }), [200, 201], "inventory tracking");
}
must(await pos("PUT", `/api/v1/pos/catalog/products/${productId}/branches/${branchId}/availability`, { isOffered: true }), 200, "availability");
out.product = { id: productId, sku: SKU, sellingPrice: 25, openingQuantity: 100 };
out.product.stock = must(await pos("GET", `/api/v1/pos/inventory/${productId}/stock-rollup`), 200, "stock").json;

// 3. Org-scoped cashier: contact-email invitation accepted anonymously (separate staff identity).
const invites = must(await api("GET", `/api/v1/organizations/${orgId}/staff-invitations`), 200, "staff invitations").json.items ?? [];
let cashierInvite = invites.find((i) => (i.email ?? "").toLowerCase() === CASHIER_EMAIL);
if (!cashierInvite) {
  cashierInvite = must(await api("POST", `/api/v1/organizations/${orgId}/staff-invitations`,
    { email: CASHIER_EMAIL, role: "OrganizationMember", firstName: "Bea", lastName: "Cashier", productRole: "Cashier" }), [200, 201], "cashier invitation").json;
}
const cashierFile = path.join(STATE, "cashier-login");
if (!fs.existsSync(cashierFile)) {
  let token = null;
  for (let i = 0; i < 20 && !token; i++) {
    const list = await req(MAILPIT, "GET", `/api/v1/search?query=${encodeURIComponent(`to:${CASHIER_EMAIL}`)}`, "127.0.0.1");
    const id = list.json?.messages?.[0]?.ID;
    if (id) {
      const msg = await req(MAILPIT, "GET", `/api/v1/message/${id}`, "127.0.0.1");
      token = /[?&]token=([A-Za-z0-9_\-%.]+)/.exec(msg.json?.Text ?? msg.json?.HTML ?? "")?.[1] ?? null;
    }
    if (!token) await new Promise((r) => setTimeout(r, 1000));
  }
  if (!token) throw new Error("cashier invitation email not found in disposable Mailpit");
  const accepted = must(await req(PLATFORM, "POST", "/api/v1/platform/auth/organization-invitations/accept", BUSINESS,
    { body: { token: decodeURIComponent(token), password: CASHIER_PASSWORD, displayName: "Bea Cashier" } }), 200, "accept cashier invitation").json;
  fs.writeFileSync(cashierFile, accepted.staffLogin);
  out.cashierUserId = accepted.userId;
}
const cashierLogin = fs.readFileSync(cashierFile, "utf8").trim();
out.cashier = { staffLogin: cashierLogin, contactEmail: CASHIER_EMAIL, passwordFile: ".tmp-isolated-stack/cashier-password" };
const members = must(await api("GET", `${base}/members?take=50`), 200, "members").json.items;
const cashierMember = members.find((m) => m.role === "OrganizationMember");
out.cashier.userId = cashierMember.userId;
must(await api("PUT", `${base}/members/${cashierMember.id}/branch-assignments`, { scope: "AllActive", branchIds: [], areaIds: [] }), 200, "cashier branches");
must(await api("PUT", `/api/v1/organizations/${orgId}/product-local-roles/users/${cashierMember.userId}`,
  { productCode: "pinoy-business-pos", roleCode: "Cashier", reason: "B4+B5 isolated synthetic fixture" }), 200, "cashier role");

// 4. Linked customer: owner requests, Personal customer accepts on the Consumer host.
const linkReqs = must(await api("GET", `/api/v1/organizations/${orgId}/customer-link-requests`), 200, "link requests").json;
if (!JSON.stringify(linkReqs).includes(customer.userId)) {
  must(await api("POST", `/api/v1/organizations/${orgId}/customers/with-personal-link`,
    { displayName: "Luis Navarro", targetUserIdentityId: customer.userId, owningProductCode: "pinoy-business-pos" }), 201, "customer link");
}
const luis = await session(customer.username, PASSWORD, CONSUMER);
must(await luis.platform("PUT", "/api/v1/personal/profile", { displayName: "Luis Navarro", firstName: "Luis", lastName: "Navarro",
  phone: "+639170000002", country: "PH", cityMunicipality: "Quezon City", provinceState: "Metro Manila",
  addressLine1: "34 Synthetic Avenue", barangay: "Bagong Pag-asa", province: "Metro Manila", postalCode: "1100" }), [200, 204], "luis profile");
const luisEarlyProfile = must(await luis.platform("GET", "/api/v1/personal/profile"), 200, "luis profile read").json;
const findPublicIdEarly = (o) => o && typeof o === "object"
  ? (o.publicUserId ?? Object.values(o).map(findPublicIdEarly).find(Boolean)) : undefined;
const pendingRaw = must(await luis.platform("GET", "/api/v1/personal/customer-link-requests"), 200, "personal link requests").json;
for (const p of (Array.isArray(pendingRaw) ? pendingRaw : pendingRaw.items ?? []).filter((x) => x.organizationId === orgId)) {
  must(await luis.platform("POST", `/api/v1/personal/customer-link-requests/${p.id ?? p.requestId}/accept`, {}), [200, 204], "accept link");
}
// Business creates the POS customer row second (CustomerFormPage.createWithLinkRequest), keyed by the Platform id.
const allLinks = must(await api("GET", `/api/v1/organizations/${orgId}/customer-link-requests`), 200, "link requests").json;
const linkItems = Array.isArray(allLinks) ? allLinks : allLinks.items ?? [];
const luisLink = linkItems.find((l) => JSON.stringify(l).includes(customer.userId));
const platformBusinessCustomerId = luisLink?.businessCustomerId ?? luisLink?.customerId;
out.linkedCustomer.platformBusinessCustomerId = platformBusinessCustomerId;
const posCustomers = must(await pos("GET", "/api/v1/pos/customers?search=Luis"), 200, "pos customers").json;
let posCustomer = (posCustomers.items ?? posCustomers).find((c) => c.platformBusinessCustomerId === platformBusinessCustomerId);
if (!posCustomer) {
  const customerId = crypto.randomUUID();
  const body = { displayName: "Luis Navarro", mobileNumber: null, address: null, notes: null, customerId,
    platformBusinessCustomerId, linkedPersonalPublicUserId: findPublicIdEarly(luisEarlyProfile) ?? undefined };
  const json = JSON.stringify(body);
  posCustomer = must(await pos("POST", "/api/v1/pos/customers", body, {
    "Idempotency-Key": customerId.replace(/-/g, ""), "X-Pos-Payload-Hash": crypto.createHash("sha256").update(json).digest("hex"),
    "X-Pos-Operation-Id": customerId, "X-Pos-Operation-Type": "customer.create" }), [200, 201], "pos linked customer").json;
}
out.linkedCustomer.posCustomerId = posCustomer.customerId;
const cap = await luis.platform("GET", `/api/v1/personal/linked-merchants/${orgId}/ordering-capability`);
out.linkedCustomer.orderingCapability = cap.status === 200 ? cap.json : `${cap.status} ${cap.text.slice(0, 160)}`;

// 5. Workplace invitation for the Personal customer by ExItS ID (left pending for Pinoy One).
const luisMe = must(await luis.platform("GET", "/api/v1/platform/auth/me"), 200, "luis me").json;
const luisProfile = must(await luis.platform("GET", "/api/v1/personal/profile"), 200, "luis profile read").json;
const findPublicId = (o) => o && typeof o === "object"
  ? (o.publicUserId ?? Object.values(o).map(findPublicId).find(Boolean)) : undefined;
const publicUserId = findPublicId(luisMe) ?? findPublicId(luisProfile);
out.workplaceInvitation = { targetUsername: customer.username, targetPublicUserId: publicUserId ?? null };
const orgInvites = must(await api("GET", `${base}/invitations?status=Pending`), 200, "org invitations").json.items ?? [];
let workplace = orgInvites.find((i) => i.targetPersonalUserId === customer.userId);
if (!workplace && publicUserId) {
  workplace = must(await api("POST", `${base}/invitations`, { publicUserIdOrQrPayload: publicUserId, role: "OrganizationMember", productRole: "Cashier" }), [200, 201], "workplace invitation").json;
}
out.workplaceInvitation.id = workplace?.id ?? null;
const pendingForLuis = await luis.platform("GET", "/api/v1/platform/invitations/my-pending");
out.workplaceInvitation.visibleToConsumer = pendingForLuis.status === 200 ? (pendingForLuis.json ?? []).some((i) => i.id === workplace?.id) : pendingForLuis.status;

fs.writeFileSync(path.join(STATE, "fixtures.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));

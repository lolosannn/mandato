"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, type Color, type Product } from "@/lib/products";
import type { Coupon, SiteData } from "@/lib/site";
import { money } from "@/lib/format";
import { asset } from "@/lib/asset";
import { OrdersTab } from "./OrdersTab";
import { StatsTab } from "./StatsTab";

type Tab = "pedidos" | "stats" | "productos" | "promos" | "portada" | "envios";

const TABS: { id: Tab; label: string }[] = [
  { id: "pedidos", label: "Pedidos" },
  { id: "stats", label: "Estadísticas" },
  { id: "productos", label: "Productos" },
  { id: "promos", label: "Promociones" },
  { id: "portada", label: "Portada" },
  { id: "envios", label: "Envíos y pagos" },
];

const img = (s: string) => (s.startsWith("/") ? asset(s) : s);

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Achica la foto en el navegador (máx. 1600 px, WEBP) antes de subirla.
async function uploadImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.82));
  if (!blob) throw new Error("No se pudo procesar la foto.");
  const res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": blob.type }, body: blob });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "No se pudo subir la foto.");
  return data.url as string;
}

function ImageInput({ onUploaded, label = "Subir foto", multiple = false }: { onUploaded: (url: string) => void; label?: string; multiple?: boolean }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="adm-upload">
      <label className={`btn btn-line adm-btn-sm${busy ? " is-busy" : ""}`}>
        {busy ? "Subiendo…" : label}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          hidden
          disabled={busy}
          onChange={async (e) => {
            const files = Array.from(e.target.files ?? []);
            e.target.value = "";
            if (!files.length) return;
            setBusy(true);
            setError("");
            try {
              for (const f of files) onUploaded(await uploadImage(f));
            } catch (err) {
              setError(err instanceof Error ? err.message : "No se pudo subir la foto.");
            }
            setBusy(false);
          }}
        />
      </label>
      {error && <span className="error" style={{ fontSize: 13 }}>{error}</span>}
    </span>
  );
}

export function AdminPanel() {
  const [site, setSite] = useState<SiteData | null>(null);
  const [saved, setSaved] = useState("");
  const [tab, setTab] = useState<Tab>("pedidos");
  const [editing, setEditing] = useState<number | null>(null); // índice del producto abierto
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/site")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: SiteData) => {
        setSite(d);
        setSaved(JSON.stringify(d));
      })
      .catch((code) => {
        if (code === 401) window.location.reload();
        else setStatus({ kind: "error", text: "No se pudieron cargar los datos. Recargá la página." });
      });
  }, []);

  const dirty = site !== null && JSON.stringify(site) !== saved;

  // Avisar antes de salir si hay cambios sin guardar.
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);

  // `next` permite guardar un estado nuevo al toque (por ejemplo, al borrar un producto).
  async function save(next?: SiteData, okText = "¡Guardado! Ya se ve en la web.") {
    const toSave = next ?? site;
    if (!toSave) return false;
    setSaving(true);
    setStatus(null);
    let ok = false;
    try {
      const res = await fetch("/api/admin/site", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSave),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "No se pudo guardar.");
      setSite(data);
      setSaved(JSON.stringify(data));
      setStatus({ kind: "ok", text: okText });
      ok = true;
    } catch (e) {
      setStatus({ kind: "error", text: e instanceof Error ? e.message : "No se pudo guardar." });
    }
    setSaving(false);
    return ok;
  }

  async function logout() {
    if (dirty && !confirm("Tenés cambios sin guardar. ¿Salir igual?")) return;
    await fetch("/api/admin/login", { method: "DELETE" });
    window.location.href = "/";
  }

  if (!site) {
    return (
      <div className="adm">
        <div className="adm-wrap" style={{ padding: 48 }}>{status ? <p className="error">{status.text}</p> : "Cargando…"}</div>
      </div>
    );
  }

  const update = (patch: Partial<SiteData>) => setSite({ ...site, ...patch });
  const setProduct = (i: number, p: Product) => update({ products: site.products.map((x, j) => (j === i ? p : x)) });

  return (
    <div className="adm">
      <header className="adm-top">
        <div className="adm-wrap adm-top-row">
          <strong className="adm-brand">MANDATO · Panel</strong>
          <nav className="adm-tabs">
            {TABS.map((t) => (
              <button key={t.id} className={tab === t.id ? "on" : ""} onClick={() => { setTab(t.id); setEditing(null); }}>
                {t.label}
              </button>
            ))}
          </nav>
          <div className="adm-top-actions">
            <a href="/" target="_blank" rel="noreferrer" className="adm-link">Ver la web ↗</a>
            <button className="adm-link" onClick={logout}>Salir</button>
          </div>
        </div>
      </header>

      <div className="adm-wrap adm-body">
        {tab === "pedidos" && <OrdersTab />}
        {tab === "stats" && <StatsTab />}
        {tab === "productos" &&
          (editing === null ? (
            <ProductList
              site={site}
              onOpen={setEditing}
              onNew={() => {
                const p: Product = {
                  slug: "",
                  name: "",
                  category: "trajes",
                  price: 0,
                  colors: [{ name: "Negro", hex: "#141414" }],
                  sizes: ["S", "M", "L", "XL"],
                  description: "",
                  details: [],
                  weightKg: 1,
                  images: [],
                  hidden: true,
                };
                update({ products: [p, ...site.products] });
                setEditing(0);
              }}
              onMove={(i, d) => {
                const list = [...site.products];
                const j = i + d;
                if (j < 0 || j >= list.length) return;
                [list[i], list[j]] = [list[j], list[i]];
                update({ products: list });
              }}
            />
          ) : (
            <ProductEditor
              product={site.products[editing]}
              all={site.products}
              onChange={(p) => setProduct(editing, p)}
              onPatch={(fn) =>
                // Actualización sobre el último estado: las fotos que terminan de subir no pisan lo que se editó mientras tanto.
                setSite((prev) => prev && { ...prev, products: prev.products.map((x, j) => (j === editing ? fn(x) : x)) })
              }
              onBack={() => setEditing(null)}
              onDelete={async () => {
                const name = site.products[editing].name || "este producto";
                if (!confirm(`¿Borrar "${name}"?\n\nSe saca de la web al toque y no se puede deshacer.\n(Si solo querés que no se vea por un tiempo, cancelá y destildá "Visible en la web".)`)) return;
                const next = { ...site, products: site.products.filter((_, j) => j !== editing) };
                setEditing(null);
                setSite(next);
                await save(next, `Listo: "${name}" se borró de la web.`);
              }}
            />
          ))}
        {tab === "promos" && <Promos site={site} update={update} />}
        {tab === "portada" && <HeroEditor site={site} update={update} />}
        {tab === "envios" && <Shipping site={site} update={update} />}
      </div>

      <div className={`adm-savebar${dirty || status ? " show" : ""}`}>
        <div className="adm-wrap adm-savebar-row">
          <span className={status?.kind === "error" ? "error" : ""} role="status">
            {status ? status.text : dirty ? "Tenés cambios sin guardar." : ""}
          </span>
          <div style={{ display: "flex", gap: 12 }}>
            {dirty && (
              <button className="btn btn-line adm-btn-sm" disabled={saving} onClick={() => { setSite(JSON.parse(saved)); setStatus(null); setEditing(null); }}>
                Descartar
              </button>
            )}
            <button className="btn btn-gold adm-btn-sm" disabled={!dirty || saving} onClick={() => save()}>
              {saving ? "Guardando…" : "Guardar cambios"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Productos ----------

function ProductList({ site, onOpen, onNew, onMove }: { site: SiteData; onOpen: (i: number) => void; onNew: () => void; onMove: (i: number, d: number) => void }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const rows = site.products
    .map((p, i) => ({ p, i }))
    .filter(({ p }) => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <section className="adm-section">
      <div className="adm-head">
        <h2 className="display">Productos <small>({site.products.length})</small></h2>
        <button className="btn btn-gold adm-btn-sm" onClick={onNew}>+ Nuevo producto</button>
      </div>
      <div className="adm-filters">
        <input className="input" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <ul className="adm-list">
        {rows.map(({ p, i }) => (
          <li key={`${p.slug}-${i}`} className={p.hidden ? "is-hidden" : ""}>
            <button className="adm-row" onClick={() => onOpen(i)}>
              <span className="adm-thumb">{p.images[0] ? <img src={img(p.images[0])} alt="" /> : null}</span>
              <span className="adm-row-main">
                <b>{p.name || "(sin nombre)"}</b>
                <small>{CATEGORIES.find((c) => c.id === p.category)?.name} · {p.colors.length} {p.colors.length === 1 ? "color" : "colores"}</small>
              </span>
              <span className="adm-badges">
                {p.hidden && <em className="b-off">Oculto</em>}
                {p.listPrice && <em className="b-promo">Oferta</em>}
                {p.featured && <em>Destacado</em>}
                {p.rentalOnly && <em>Alquiler</em>}
              </span>
              <span className="adm-price">
                {p.listPrice ? <s>{money(p.listPrice)}</s> : null} {money(p.price)}
              </span>
            </button>
            {!q && !cat && (
              <span className="adm-move">
                <button aria-label="Subir" onClick={() => onMove(i, -1)}>↑</button>
                <button aria-label="Bajar" onClick={() => onMove(i, 1)}>↓</button>
              </span>
            )}
          </li>
        ))}
      </ul>
      <p className="adm-hint">El orden de esta lista es el orden en que aparecen en la tienda.</p>
    </section>
  );
}

function ProductEditor({
  product: p,
  all,
  onChange,
  onPatch,
  onBack,
  onDelete,
}: {
  product: Product;
  all: Product[];
  onChange: (p: Product) => void;
  onPatch: (fn: (p: Product) => Product) => void;
  onBack: () => void;
  onDelete: () => void;
}) {
  const set = (patch: Partial<Product>) => onChange({ ...p, ...patch });
  const isNew = !all.some((x) => x !== p && x.slug === p.slug) && !p.slug;
  const [sizesText, setSizesText] = useState(p.sizes.join(", "));

  const setColor = (i: number, patch: Partial<Color>) => set({ colors: p.colors.map((c, j) => (j === i ? { ...c, ...patch } : c)) });
  const moveImage = (i: number, d: number) => {
    const list = [...p.images];
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    set({ images: list });
  };

  return (
    <section className="adm-section">
      <div className="adm-head">
        <button className="adm-link" onClick={onBack}>← Volver a la lista</button>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          {p.slug && !p.hidden && <a className="adm-link" href={`/producto/${p.slug}`} target="_blank" rel="noreferrer">Ver en la web ↗</a>}
          <button className="adm-link danger" onClick={onDelete}>Borrar</button>
        </div>
      </div>

      <div className="adm-grid">
        <label className="field adm-span2">
          Nombre
          <input
            className="input"
            value={p.name}
            onChange={(e) => set({ name: e.target.value, ...(isNew || !p.slug ? { slug: slugify(e.target.value) } : {}) })}
          />
        </label>
        <label className="field">
          Categoría
          <select className="input" value={p.category} onChange={(e) => set({ category: e.target.value as Product["category"] })}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="field">
          Enlace <small className="adm-muted">mandato.com.ar/producto/…</small>
          <input className="input" value={p.slug} onChange={(e) => set({ slug: slugify(e.target.value) })} />
        </label>
        <label className="field">
          Precio
          <input className="input" type="number" min={0} inputMode="numeric" value={p.price || ""} onChange={(e) => set({ price: Number(e.target.value) })} />
        </label>
        <label className="field">
          Precio anterior <small className="adm-muted">(para oferta: se ve tachado)</small>
          <input
            className="input"
            type="number"
            min={0}
            inputMode="numeric"
            value={p.listPrice || ""}
            onChange={(e) => {
              const v = Number(e.target.value);
              const { listPrice: _, ...rest } = p;
              onChange(v > 0 ? { ...rest, listPrice: v } : rest);
            }}
          />
        </label>
        <label className="field adm-span2">
          Descripción
          <textarea className="input adm-textarea" rows={3} value={p.description} onChange={(e) => set({ description: e.target.value })} />
        </label>
        <label className="field adm-span2">
          Detalles <small className="adm-muted">(uno por línea: tela, corte, cuidados…)</small>
          <textarea className="input adm-textarea" rows={3} value={p.details.join("\n")} onChange={(e) => set({ details: e.target.value.split("\n") })} />
        </label>
      </div>

      <div className="adm-checks">
        <label><input type="checkbox" checked={!p.hidden} onChange={(e) => set({ hidden: !e.target.checked })} /> Visible en la web</label>
        <label><input type="checkbox" checked={!!p.featured} onChange={(e) => set({ featured: e.target.checked })} /> Destacado en el inicio</label>
        <label><input type="checkbox" checked={!!p.rentalOnly} onChange={(e) => set({ rentalOnly: e.target.checked })} /> Solo alquiler (no se compra online)</label>
        <label>
          Etiqueta{" "}
          <select className="input adm-inline" value={p.tag ?? ""} onChange={(e) => set({ tag: (e.target.value || undefined) as Product["tag"] })}>
            <option value="">Ninguna</option>
            <option value="Nuevo">Nuevo</option>
            <option value="Más vendido">Más vendido</option>
          </select>
        </label>
      </div>

      <h3 className="adm-h3">Fotos</h3>
      <p className="adm-hint">La primera es la que se ve en la tienda. Las fotos de cada color se cargan más abajo.</p>
      <div className="adm-photos">
        {p.images.map((s, i) => (
          <figure key={s + i}>
            <img src={img(s)} alt="" />
            <figcaption>
              <button onClick={() => moveImage(i, -1)} aria-label="Mover a la izquierda">←</button>
              <button onClick={() => moveImage(i, 1)} aria-label="Mover a la derecha">→</button>
              <button onClick={() => set({ images: p.images.filter((_, j) => j !== i) })} aria-label="Quitar">✕</button>
            </figcaption>
          </figure>
        ))}
        <div className="adm-photo-add">
          <ImageInput multiple label="+ Agregar fotos" onUploaded={(url) => onPatch((x) => ({ ...x, images: [...x.images, url] }))} />
        </div>
      </div>

      <h3 className="adm-h3">Colores</h3>
      <div className="adm-colors">
        {p.colors.map((c, i) => (
          <div key={i} className="adm-color">
            <span className="adm-color-photo">{c.image ? <img src={img(c.image)} alt="" /> : <span style={{ background: c.hex }} />}</span>
            <input className="input" placeholder="Nombre del color" value={c.name} onChange={(e) => setColor(i, { name: e.target.value })} />
            <input
              type="color"
              className="adm-swatch"
              value={/^#[0-9a-fA-F]{6}$/.test(c.hex) ? c.hex : "#777777"}
              onChange={(e) => setColor(i, { hex: e.target.value })}
              aria-label="Color de la muestra"
            />
            <ImageInput
              label={c.image ? "Cambiar foto" : "Foto del color"}
              onUploaded={(url) => onPatch((x) => ({ ...x, colors: x.colors.map((cc, j) => (j === i ? { ...cc, image: url } : cc)) }))}
            />
            {c.image && <button className="adm-link" onClick={() => setColor(i, { image: undefined })}>Quitar foto</button>}
            <button className="adm-link danger" onClick={() => set({ colors: p.colors.filter((_, j) => j !== i) })} aria-label="Quitar color">✕</button>
          </div>
        ))}
        <button className="btn btn-line adm-btn-sm" style={{ alignSelf: "flex-start" }} onClick={() => set({ colors: [...p.colors, { name: "", hex: "#777777" }] })}>
          + Agregar color
        </button>
      </div>

      <h3 className="adm-h3">Talles</h3>
      <label className="field">
        Talles separados por coma
        <input
          className="input"
          value={sizesText}
          onChange={(e) => {
            setSizesText(e.target.value);
            set({ sizes: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) });
          }}
        />
      </label>
      {p.sizes.length > 0 && (
        <>
          <p className="adm-hint">Tocá un talle para marcarlo sin stock:</p>
          <div className="adm-sizes">
            {p.sizes.map((s) => {
              const out = p.soldOut?.includes(s);
              return (
                <button
                  key={s}
                  className={out ? "out" : ""}
                  onClick={() => set({ soldOut: out ? p.soldOut!.filter((x) => x !== s) : [...(p.soldOut ?? []), s] })}
                >
                  {s}{out ? " · sin stock" : ""}
                </button>
              );
            })}
          </div>
        </>
      )}

      <h3 className="adm-h3">Envío</h3>
      <label className="field" style={{ maxWidth: 240 }}>
        Peso aproximado (kg)
        <input className="input" type="number" min={0} step={0.05} value={p.weightKg} onChange={(e) => set({ weightKg: Number(e.target.value) })} />
      </label>
    </section>
  );
}

// ---------- Promociones ----------

function Promos({ site, update }: { site: SiteData; update: (p: Partial<SiteData>) => void }) {
  const [cat, setCat] = useState("");
  const [pct, setPct] = useState(20);
  const inScope = (p: Product) => !p.rentalOnly && (!cat || p.category === cat);
  const onSale = site.products.filter((p) => p.listPrice).length;

  function applySale() {
    if (!(pct > 0 && pct < 100)) return;
    const n = site.products.filter(inScope).length;
    if (!confirm(`¿Poner ${pct}% OFF en ${n} productos${cat ? ` de ${CATEGORIES.find((c) => c.id === cat)?.name}` : ""}?`)) return;
    update({
      products: site.products.map((p) => {
        if (!inScope(p)) return p;
        const base = p.listPrice ?? p.price;
        return { ...p, listPrice: base, price: Math.round((base * (1 - pct / 100)) / 100) * 100 };
      }),
    });
  }

  function removeSale() {
    if (!confirm("¿Quitar las ofertas y volver a los precios anteriores?")) return;
    update({
      products: site.products.map((p) => {
        if (!inScope(p) || !p.listPrice) return p;
        const { listPrice, ...rest } = p;
        return { ...rest, price: listPrice };
      }),
    });
  }

  const setCoupon = (i: number, patch: Partial<Coupon>) => update({ coupons: site.coupons.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  return (
    <>
      <section className="adm-section">
        <h2 className="display">Ofertas</h2>
        <p className="adm-hint">
          Baja el precio y muestra el anterior tachado con el % OFF. Hoy hay <b>{onSale}</b> productos en oferta. También se puede poner una oferta a un solo producto desde su ficha.
        </p>
        <div className="adm-filters">
          <select className="input" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">Toda la tienda</option>
            {CATEGORIES.filter((c) => c.id !== "alquiler").map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <label className="adm-pct">
            <input className="input" type="number" min={1} max={90} value={pct} onChange={(e) => setPct(Number(e.target.value))} />
            % OFF
          </label>
          <button className="btn btn-gold adm-btn-sm" onClick={applySale}>Aplicar oferta</button>
          <button className="btn btn-line adm-btn-sm" onClick={removeSale}>Quitar ofertas</button>
        </div>
      </section>

      <section className="adm-section">
        <h2 className="display">Códigos de descuento</h2>
        <p className="adm-hint">El cliente lo escribe al pagar. Ej: CANAL20 para el canal de WhatsApp.</p>
        <div className="adm-table">
          {site.coupons.map((c, i) => (
            <div key={i} className="adm-coupon">
              <input className="input" placeholder="CÓDIGO" value={c.code} onChange={(e) => setCoupon(i, { code: e.target.value.toUpperCase().replace(/\s+/g, "") })} />
              <label className="adm-pct">
                <input className="input" type="number" min={1} max={99} value={c.pct || ""} onChange={(e) => setCoupon(i, { pct: Number(e.target.value) })} />
                %
              </label>
              <input className="input" placeholder="Para qué es (ej: Canal de WhatsApp)" value={c.label} onChange={(e) => setCoupon(i, { label: e.target.value })} />
              <label className="adm-toggle"><input type="checkbox" checked={c.active} onChange={(e) => setCoupon(i, { active: e.target.checked })} /> Activo</label>
              <button className="adm-link danger" onClick={() => update({ coupons: site.coupons.filter((_, j) => j !== i) })}>Borrar</button>
            </div>
          ))}
        </div>
        <button className="btn btn-line adm-btn-sm" onClick={() => update({ coupons: [...site.coupons, { code: "", pct: 10, label: "", active: true }] })}>
          + Nuevo código
        </button>
      </section>

      <section className="adm-section">
        <h2 className="display">Franja de anuncios</h2>
        <p className="adm-hint">Los textos de la franja dorada de arriba de todo (hasta 4).</p>
        <div className="adm-table">
          {site.announce.map((a, i) => (
            <div key={i} className="adm-coupon">
              <input className="input" value={a} maxLength={60} onChange={(e) => update({ announce: site.announce.map((x, j) => (j === i ? e.target.value : x)) })} />
              <button className="adm-link danger" onClick={() => update({ announce: site.announce.filter((_, j) => j !== i) })}>Borrar</button>
            </div>
          ))}
        </div>
        {site.announce.length < 4 && (
          <button className="btn btn-line adm-btn-sm" onClick={() => update({ announce: [...site.announce, ""] })}>+ Agregar texto</button>
        )}
      </section>
    </>
  );
}

// ---------- Portada ----------

function HeroEditor({ site, update }: { site: SiteData; update: (p: Partial<SiteData>) => void }) {
  const h = site.hero;
  const set = (patch: Partial<SiteData["hero"]>) => update({ hero: { ...h, ...patch } });
  const gallery = useMemo(() => {
    const all = ["/img/hero-saco-celeste.webp", "/img/hero-puerto-madero.webp", "/img/local-noche.webp", "/img/alquiler-gala.webp"];
    for (const p of site.products) for (const s of [...p.images, ...p.colors.map((c) => c.image ?? "")]) if (s && !all.includes(s)) all.push(s);
    return all;
  }, [site.products]);
  const [x, y] = h.imageFocus.split(" ");

  return (
    <section className="adm-section">
      <h2 className="display">Portada del inicio</h2>
      <div className="adm-hero">
        <div className="adm-grid" style={{ alignContent: "start" }}>
          <label className="field adm-span2">Texto chico de arriba<input className="input" value={h.eyebrow} onChange={(e) => set({ eyebrow: e.target.value })} /></label>
          <label className="field adm-span2">Título<input className="input" value={h.title} onChange={(e) => set({ title: e.target.value })} /></label>
          <label className="field adm-span2">Final del título <small className="adm-muted">(va en dorado)</small><input className="input" value={h.titleEm} onChange={(e) => set({ titleEm: e.target.value })} /></label>
          <label className="field adm-span2">Texto<textarea className="input adm-textarea" rows={4} value={h.lead} onChange={(e) => set({ lead: e.target.value })} /></label>
          <label className="field adm-span2">Descripción de la foto <small className="adm-muted">(para buscadores y lectores de pantalla)</small><input className="input" value={h.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} /></label>
          <label className="field">
            Encuadre horizontal
            <select className="input" value={x} onChange={(e) => set({ imageFocus: `${e.target.value} ${y}` })}>
              <option value="left">Izquierda</option><option value="center">Centro</option><option value="right">Derecha</option>
            </select>
          </label>
          <label className="field">
            Encuadre vertical
            <select className="input" value={y} onChange={(e) => set({ imageFocus: `${x} ${e.target.value}` })}>
              <option value="top">Arriba</option><option value="20%">Un poco arriba</option><option value="center">Centro</option><option value="bottom">Abajo</option>
            </select>
          </label>
        </div>
        <div className="adm-hero-preview">
          <img src={img(h.image)} alt="" style={{ objectPosition: h.imageFocus }} />
          <div>
            {h.eyebrow && <small>{h.eyebrow}</small>}
            <strong className="display">{h.title} <em>{h.titleEm}</em></strong>
          </div>
        </div>
      </div>
      <h3 className="adm-h3">Foto</h3>
      <ImageInput label="Subir foto nueva" onUploaded={(url) => set({ image: url })} />
      <p className="adm-hint">O elegí una de las que ya están en la web:</p>
      <div className="adm-pick">
        {gallery.map((s) => (
          <button key={s} className={s === h.image ? "on" : ""} onClick={() => set({ image: s })}>
            <img src={img(s)} alt="" loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

// ---------- Envíos y pagos ----------

function Shipping({ site, update }: { site: SiteData; update: (p: Partial<SiteData>) => void }) {
  const s = site.shipping;
  return (
    <section className="adm-section">
      <h2 className="display">Envíos y pagos</h2>
      <div className="adm-grid" style={{ maxWidth: 640 }}>
        <label className="field">Costo del envío<input className="input" type="number" min={0} value={s.cost} onChange={(e) => update({ shipping: { ...s, cost: Number(e.target.value) } })} /></label>
        <label className="field">Envío gratis desde<input className="input" type="number" min={0} value={s.freeFrom} onChange={(e) => update({ shipping: { ...s, freeFrom: Number(e.target.value) } })} /></label>
        <label className="field">Descuento por transferencia (%)<input className="input" type="number" min={0} max={50} value={site.transferPct} onChange={(e) => update({ transferPct: Number(e.target.value) })} /></label>
      </div>
      <p className="adm-hint">
        Si cambiás el envío gratis, acordate de cambiar también el texto de la franja de anuncios (en Promociones). Las cuotas sin interés se activan en Mercado Pago.
      </p>
    </section>
  );
}

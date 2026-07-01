"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  quantity: number;
  notes: string | null;
  created_at?: string;
};

type FormState = {
  name: string;
  category: string;
  price: string;
  quantity: string;
  notes: string;
};

const initialForm: FormState = {
  name: "",
  category: "Informatica",
  price: "",
  quantity: "",
  notes: "",
};

const seedProducts: Product[] = [
  {
    id: "seed-1",
    name: "Mouse sem fio",
    category: "Acessorios",
    price: 79.9,
    quantity: 14,
    notes: "Exemplo inicial para demonstracao.",
  },
  {
    id: "seed-2",
    name: "Caderno universitario",
    category: "Escritorio",
    price: 22.5,
    quantity: 4,
    notes: "Item com estoque baixo para teste.",
  },
];

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

function formatCurrency(value: number) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

function formatCategory(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}

export default function Home() {
  const [products, setProducts] = useState<Product[]>(seedProducts);
  const [form, setForm] = useState<FormState>(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    void loadProducts();
  }, []);

  async function loadProducts() {
    if (!supabase) {
      setProducts(seedProducts);
      setLoading(false);
      setError(
        "Configure NEXT_PUBLIC_SUPABASE_URL e NEXT_PUBLIC_SUPABASE_ANON_KEY para conectar ao banco. Mostrando dados de exemplo."
      );
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from("products")
      .select("id, name, category, price, quantity, notes, created_at")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setProducts(seedProducts);
    } else {
      setProducts((data as Product[]) ?? []);
    }

    setLoading(false);
  }

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return products;

    return products.filter((product) => {
      return [product.name, product.category, product.notes ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(term);
    });
  }, [products, search]);

  const stats = useMemo(() => {
    const total = products.length;
    const lowStock = products.filter((product) => product.quantity < 5).length;
    const value = products.reduce(
      (sum, product) => sum + product.price * product.quantity,
      0
    );

    return { total, lowStock, value };
  }, [products]);

  async function saveProduct() {
    if (!form.name.trim()) {
      setError("Informe o nome do produto.");
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      quantity: Number(form.quantity),
      notes: form.notes.trim() || null,
    };

    if (!supabase) {
      const nextProduct: Product = {
        id: editingId ?? crypto.randomUUID(),
        ...payload,
      };

      setProducts((current) => {
        if (editingId) {
          return current.map((product) =>
            product.id === editingId ? nextProduct : product
          );
        }

        return [nextProduct, ...current];
      });

      setSuccess(editingId ? "Produto atualizado." : "Produto cadastrado.");
      setEditingId(null);
      setForm(initialForm);
      setSaving(false);
      return;
    }

    if (editingId) {
      const { error: updateError } = await supabase
        .from("products")
        .update(payload)
        .eq("id", editingId);

      if (updateError) {
        setError(updateError.message);
      } else {
        setSuccess("Produto atualizado com sucesso.");
        setEditingId(null);
        setForm(initialForm);
        await loadProducts();
      }
    } else {
      const { error: insertError } = await supabase
        .from("products")
        .insert(payload);

      if (insertError) {
        setError(insertError.message);
      } else {
        setSuccess("Produto cadastrado com sucesso.");
        setForm(initialForm);
        await loadProducts();
      }
    }

    setSaving(false);
  }

  async function deleteProduct(id: string) {
    const confirmed = window.confirm("Excluir este produto?");

    if (!confirmed) return;

    setSaving(true);
    setError(null);
    setSuccess(null);

    if (!supabase) {
      setProducts((current) => current.filter((product) => product.id !== id));
      setSuccess("Produto removido.");
      setSaving(false);
      return;
    }

    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
    } else {
      setSuccess("Produto removido com sucesso.");
      await loadProducts();
    }

    setSaving(false);
  }

  function startEdit(product: Product) {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      quantity: String(product.quantity),
      notes: product.notes ?? "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(initialForm);
    setError(null);
    setSuccess(null);
  }

  return (
    <main
      className="min-h-screen px-4 py-8 text-slate-900 sm:px-6 lg:px-8"
      style={{
        backgroundImage:
          "radial-gradient(circle at top left, rgba(244,162,97,.25), transparent 28%), radial-gradient(circle at bottom right, rgba(45,106,79,.18), transparent 32%), linear-gradient(135deg, #f4efe7 0%, #f7f8fb 100%)",
      }}
    >
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="rounded-[28px] border border-black/5 bg-white/80 p-8 shadow-[0_18px_50px_rgba(23,33,43,0.12)] backdrop-blur-xl">
          <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-700">
            Imersao Profissional
          </p>
          <div className="mt-3 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl">
                Fluxo Estoque
              </h1>
              <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
                Aplicacao web funcional para cadastro e controle de produtos com
                persistencia em banco de dados via Supabase e deploy na Vercel.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-sm font-semibold text-slate-700">
              {["Cadastro", "Busca", "Edicao", "Exclusao", "Supabase"].map(
                (item) => (
                  <span
                    key={item}
                    className="rounded-full border border-black/5 bg-white px-4 py-2 shadow-sm"
                  >
                    {item}
                  </span>
                )
              )}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <StatCard label="Total de produtos" value={String(stats.total)} />
          <StatCard
            label="Itens com estoque baixo"
            value={String(stats.lowStock)}
          />
          <StatCard
            label="Valor estimado"
            value={formatCurrency(stats.value)}
          />
        </section>

        <section className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <div className="rounded-[28px] border border-black/5 bg-white/80 p-6 shadow-[0_18px_50px_rgba(23,33,43,0.12)] backdrop-blur-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-700">
                  Cadastro
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  {editingId ? "Editar produto" : "Registrar produto"}
                </h2>
              </div>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-2xl border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5"
              >
                Limpar
              </button>
            </div>

            <div className="mt-6 space-y-4">
              <Field label="Nome do produto">
                <input
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="Ex.: Mouse sem fio"
                  className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                />
              </Field>

              <Field label="Categoria">
                <select
                  value={form.category}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                  className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                >
                  {[
                    "Informatica",
                    "Acessorios",
                    "Escritorio",
                    "Outros",
                  ].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Preco unitario">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        price: event.target.value,
                      }))
                    }
                    placeholder="0,00"
                    className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                  />
                </Field>

                <Field label="Quantidade">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={form.quantity}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        quantity: event.target.value,
                      }))
                    }
                    placeholder="0"
                    className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                  />
                </Field>
              </div>

              <Field label="Observacoes">
                <textarea
                  rows={3}
                  value={form.notes}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                  placeholder="Informacoes adicionais do produto"
                  className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                />
              </Field>

              {error ? (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </p>
              ) : null}

              {success ? (
                <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {success}
                </p>
              ) : null}

              <button
                type="button"
                disabled={saving}
                onClick={() => void saveProduct()}
                className="w-full rounded-2xl bg-linear-to-r from-emerald-700 to-emerald-900 px-5 py-3 font-semibold text-white shadow-[0_14px_28px_rgba(45,106,79,0.26)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {saving
                  ? "Salvando..."
                  : editingId
                    ? "Atualizar produto"
                    : "Salvar produto"}
              </button>
            </div>
          </div>

          <div className="rounded-[28px] border border-black/5 bg-white/80 p-6 shadow-[0_18px_50px_rgba(23,33,43,0.12)] backdrop-blur-xl">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.28em] text-emerald-700">
                  Lista
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  Produtos cadastrados
                </h2>
              </div>
              <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold text-slate-700 lg:min-w-64">
                Buscar
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Nome ou categoria"
                  className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 outline-none transition focus:border-emerald-500"
                />
              </label>
            </div>

            <div className="mt-6 overflow-hidden rounded-3xl border border-black/5 bg-white">
              <div className="overflow-x-auto">
                <table className="min-w-205 w-full border-collapse text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-[0.14em] text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Produto</th>
                      <th className="px-5 py-4">Categoria</th>
                      <th className="px-5 py-4">Preco</th>
                      <th className="px-5 py-4">Qtd</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Acoes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr>
                        <td className="px-5 py-8 text-center text-slate-500" colSpan={6}>
                          Carregando produtos...
                        </td>
                      </tr>
                    ) : filteredProducts.length === 0 ? (
                      <tr>
                        <td className="px-5 py-8 text-center text-slate-500" colSpan={6}>
                          Nenhum produto encontrado.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => {
                        const lowStock = product.quantity < 5;

                        return (
                          <tr
                            key={product.id}
                            className="border-t border-slate-100 align-top"
                          >
                            <td className="px-5 py-4">
                              <div className="font-semibold text-slate-950">
                                {product.name}
                              </div>
                              <div className="mt-1 text-sm text-slate-500">
                                {product.notes ?? "Sem observacoes"}
                              </div>
                            </td>
                            <td className="px-5 py-4 text-slate-700">
                              {formatCategory(product.category)}
                            </td>
                            <td className="px-5 py-4 text-slate-700">
                              {formatCurrency(product.price)}
                            </td>
                            <td className="px-5 py-4 text-slate-700">
                              {product.quantity}
                            </td>
                            <td className="px-5 py-4">
                              <span
                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                  lowStock
                                    ? "bg-amber-100 text-amber-800"
                                    : "bg-emerald-100 text-emerald-700"
                                }`}
                              >
                                {lowStock ? "Estoque baixo" : "Disponivel"}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => startEdit(product)}
                                  className="rounded-full border border-black/10 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5"
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void deleteProduct(product.id)}
                                  className="rounded-full border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:-translate-y-0.5"
                                >
                                  Excluir
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-4 text-sm text-slate-500">
              Configure a tabela <strong>products</strong> no Supabase com os campos
              <strong> id</strong>, <strong>name</strong>, <strong>category</strong>,
              <strong> price</strong>, <strong>quantity</strong>,
              <strong> notes</strong> e <strong>created_at</strong>.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <article className="rounded-[28px] border border-black/5 bg-white/80 p-6 shadow-[0_18px_50px_rgba(23,33,43,0.12)] backdrop-blur-xl">
      <p className="rounded-full border border-black/5 bg-white px-4 py-2 text-sm font-medium text-slate-600">
        {label}
      </p>
      <strong className="mt-4 block text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        {value}
      </strong>
    </article>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-2 text-sm font-semibold text-slate-700">
      <span>{label}</span>
      {children}
    </label>
  );
}

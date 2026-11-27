import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useParams,
} from "react-router-dom";

const API_URL = "https://jsonplaceholder.typicode.com/users";

function Navbar() {
  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? "bg-indigo-600 text-white"
        : "text-slate-700 hover:bg-slate-200"
    }`;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <Link
          to="/"
          className="text-lg font-bold text-indigo-700 tracking-tight"
        >
          Diretório de Usuários
        </Link>

        <nav className="flex items-center gap-2">
          <NavLink to="/" end className={linkClass}>
            Início
          </NavLink>
          <NavLink to="/usuarios" className={linkClass}>
            Usuários
          </NavLink>
        </nav>
      </div>
    </header>
  );
}

function Home() {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-10 shadow-sm">
      <span className="inline-block text-xs font-semibold uppercase tracking-wider bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full mb-4">
        React + Tailwind CSS + React Router
      </span>
      <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 mb-3">
        Consulta de Usuários com API Pública
      </h1>
      <p className="text-slate-600 text-base sm:text-lg leading-relaxed mb-6 max-w-2xl">
        Aplicação web responsiva que consome dados reais de uma API pública,
        valida entradas de busca, permite navegar entre rotas sem recarregar a
        página e exibe os detalhes completos de cada perfil.
      </p>
      <div className="flex flex-wrap gap-3">
        <Link
          to="/usuarios"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition"
        >
          Explorar usuários
        </Link>
        <Link
          to="/usuarios/1"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-medium hover:bg-slate-100 transition"
        >
          Ver perfil de exemplo
        </Link>
      </div>
    </section>
  );
}

function validarTermoBusca(valor) {
  const limpo = valor.trim();
  if (limpo.length > 0 && limpo.length < 2) {
    return "Digite pelo menos 2 caracteres para filtrar.";
  }
  return "";
}

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarUsuarios() {
      try {
        setCarregando(true);
        setErro("");
        const resposta = await fetch(API_URL);
        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os usuários da API.");
        }
        const dados = await resposta.json();
        const dadosValidados = Array.isArray(dados)
          ? dados.filter((item) => item && item.id && item.name && item.email)
          : [];
        if (ativo) {
          setUsuarios(dadosValidados);
        }
      } catch (err) {
        if (ativo) {
          setErro(err instanceof Error ? err.message : "Erro inesperado.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarUsuarios();
    return () => {
      ativo = false;
    };
  }, []);

  const mensagemValidacao = validarTermoBusca(busca);
  const termoNormalizado =
    mensagemValidacao === "" ? busca.trim().toLowerCase() : "";

  const usuariosFiltrados = usuarios.filter((usuario) => {
    if (!termoNormalizado) return true;
    const nome = (usuario.name || "").toLowerCase();
    const email = (usuario.email || "").toLowerCase();
    const cidade = (usuario.address?.city || "").toLowerCase();
    return (
      nome.includes(termoNormalizado) ||
      email.includes(termoNormalizado) ||
      cidade.includes(termoNormalizado)
    );
  });

  return (
    <section className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
            <p className="text-slate-600 text-sm mt-1">
              Dados obtidos da API pública JSONPlaceholder.
            </p>
          </div>

          <div className="w-full sm:w-80">
            <label
              htmlFor="busca-usuario"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Buscar por nome, e-mail ou cidade
            </label>
            <input
              id="busca-usuario"
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Ex.: Leanne, São Paulo..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {mensagemValidacao && (
              <p className="text-xs text-amber-700 mt-1">{mensagemValidacao}</p>
            )}
          </div>
        </div>
      </div>

      {carregando && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600">
          Carregando usuários...
        </div>
      )}

      {!carregando && erro && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl p-6">
          {erro}
        </div>
      )}

      {!carregando && !erro && usuariosFiltrados.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-600">
          Nenhum usuário encontrado para o filtro informado.
        </div>
      )}

      {!carregando && !erro && usuariosFiltrados.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {usuariosFiltrados.map((usuario) => (
            <article
              key={usuario.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between hover:border-indigo-300 transition"
            >
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  {usuario.name}
                </h2>
                <p className="text-sm text-slate-600 mt-1 break-all">
                  {usuario.email}
                </p>
                <p className="text-sm text-slate-500 mt-2">
                  Cidade: {usuario.address?.city || "Não informada"}
                </p>
                <p className="text-sm text-slate-500">
                  Empresa: {usuario.company?.name || "Não informada"}
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100">
                <Link
                  to={`/usuarios/${usuario.id}`}
                  className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Ver detalhes →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function DetalheUsuario() {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    async function carregarDetalhe() {
      try {
        setCarregando(true);
        setErro("");
        const resposta = await fetch(`${API_URL}/${id}`);
        if (!resposta.ok) {
          throw new Error("Usuário não encontrado.");
        }
        const dados = await resposta.json();
        if (ativo) {
          setUsuario(dados);
        }
      } catch (err) {
        if (ativo) {
          setErro(err instanceof Error ? err.message : "Erro ao carregar.");
        }
      } finally {
        if (ativo) {
          setCarregando(false);
        }
      }
    }

    carregarDetalhe();
    return () => {
      ativo = false;
    };
  }, [id]);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
      <div>
        <Link
          to="/usuarios"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
        >
          ← Voltar para a lista de usuários
        </Link>
      </div>

      {carregando && (
        <p className="text-slate-600">Carregando detalhes do usuário...</p>
      )}

      {!carregando && erro && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4">
          {erro}
        </div>
      )}

      {!carregando && !erro && usuario && (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {usuario.name}
            </h1>
            <p className="text-slate-500">@{usuario.username}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm text-slate-700">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold block text-slate-900 mb-1">
                Contato
              </span>
              <p>E-mail: {usuario.email}</p>
              <p>Telefone: {usuario.phone}</p>
              <p>Site: {usuario.website}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <span className="font-semibold block text-slate-900 mb-1">
                Endereço e Empresa
              </span>
              <p>
                Endereço: {usuario.address?.street}, {usuario.address?.suite}
              </p>
              <p>Cidade: {usuario.address?.city}</p>
              <p>Empresa: {usuario.company?.name}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function NaoEncontrado() {
  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
      <h1 className="text-2xl font-bold text-slate-900">Página não encontrada</h1>
      <p className="text-slate-600">
        A rota acessada não existe nesta aplicação.
      </p>
      <Link
        to="/"
        className="inline-flex px-4 py-2 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700"
      >
        Voltar ao início
      </Link>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
        <Navbar />
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/usuarios" element={<Usuarios />} />
            <Route path="/usuarios/:id" element={<DetalheUsuario />} />
            <Route path="*" element={<NaoEncontrado />} />
          </Routes>
        </main>
        <footer className="bg-white border-t border-slate-200 py-4 text-center text-xs text-slate-500">
          Projeto React • Tailwind CSS • React Router
        </footer>
      </div>
    </BrowserRouter>
  );
}
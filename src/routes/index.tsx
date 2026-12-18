import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import adocaoImg from "@/assets/adocao.jpg";
import labradorImg from "@/assets/labrador.jpg";
import poodleImg from "@/assets/poodle.jpg";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1100&q=85";
const TITLE = "Mundo dos Cães | Amor de quatro patas";
const DESCRIPTION =
  "Mundo dos Cães: conheça raças, aprenda a cuidar do seu melhor amigo e descubra como adotar.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:image", content: HERO_IMAGE },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: HERO_IMAGE },
    ],
  }),
  component: Index,
});

type Breed = {
  name: string;
  keywords: string;
  image: string;
  alt: string;
  text: string;
  tag: string;
};

const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;

const BREEDS: Breed[] = [
  {
    name: "Golden Retriever",
    keywords: "golden retriever",
    image: unsplash("1633722715463-d30f4f325e24"),
    alt: "Golden retriever",
    text: "Carinhoso, inteligente e muito companheiro. Adora brincar e estar perto da família.",
    tag: "Amigável",
  },
  {
    name: "Labrador",
    keywords: "labrador",
    image: labradorImg,
    alt: "Labrador",
    text: "Cheio de energia e afeto. Costuma gostar de atividades ao ar livre e água.",
    tag: "Brincalhão",
  },
  {
    name: "Bulldog Francês",
    keywords: "bulldog frances bulldogue",
    image: unsplash("1583337130417-3346a1be7dee"),
    alt: "Cachorro bulldog francês",
    text: "Pequeno, divertido e companheiro. Gosta de momentos tranquilos com seus humanos.",
    tag: "Carinhoso",
  },
  {
    name: "Shiba Inu",
    keywords: "shiba inu",
    image: unsplash("1551717743-49959800b1f6"),
    alt: "Shiba inu",
    text: "Curioso, independente e esperto. Tem personalidade marcante e muita energia.",
    tag: "Independente",
  },
  {
    name: "Poodle",
    keywords: "poodle",
    image: poodleImg,
    alt: "Poodle",
    text: "Inteligente e ativo, aprende comandos com facilidade e precisa de estímulos.",
    tag: "Inteligente",
  },
  {
    name: "Vira-lata (SRD)",
    keywords: "vira lata sem raca definida srd",
    image: unsplash("1543466835-00a7907e9de1"),
    alt: "Cão vira-lata",
    text: "Único e especial! Cães sem raça definida têm personalidades e aparências diversas.",
    tag: "Único",
  },
];

const CARE = [
  {
    icon: "🥣",
    title: "Alimentação",
    text: "Ofereça alimento adequado à idade, ao porte e às necessidades do cão. Mantenha água fresca disponível.",
  },
  {
    icon: "🩺",
    title: "Saúde",
    text: "Mantenha vacinas, vermífugo e prevenção de parasitas em dia, com orientação veterinária.",
  },
  {
    icon: "🎾",
    title: "Exercícios e carinho",
    text: "Reserve tempo para passeios, brincadeiras, socialização e descanso em um local confortável.",
  },
];

const lower = (value: string) => value.toLocaleLowerCase("pt-BR");

function Index() {
  const [search, setSearch] = useState("");
  const term = lower(search.trim());
  const visible = BREEDS.filter((breed) =>
    lower(`${breed.keywords} ${breed.name} ${breed.text} ${breed.tag}`).includes(term),
  );

  return (
    <div className="mdc">
      <header>
        <div className="wrap nav">
          <a className="brand" href="#">
            🐾 Mundo dos <span>Cães</span>
          </a>
          <nav className="links">
            <a href="#racas">Raças</a>
            <a href="#cuidados">Cuidados</a>
            <a href="#adocao">Adoção</a>
          </nav>
          <a className="cta" href="#racas">
            Explorar
          </a>
        </div>
      </header>
      <main>
        <div className="wrap hero">
          <div>
            <div className="eyebrow">Um mundo de patinhas</div>
            <h1>
              Amor que vem em <em>quatro patas.</em>
            </h1>
            <p>
              Descubra raças incríveis, aprenda a cuidar do seu companheiro e encontre inspiração
              para uma vida cheia de carinho e aventuras.
            </p>
            <div className="hero-actions">
              <a className="cta" href="#racas">
                Conhecer raças 🐶
              </a>
              <a className="secondary" href="#cuidados">
                Dicas de cuidado
              </a>
            </div>
          </div>
          <div className="hero-photo">
            <img src={HERO_IMAGE} alt="Golden retriever feliz ao ar livre" fetchPriority="high" />
            <div className="photo-note">
              Melhor amigo para sempre <small>Carinho, amizade e lealdade.</small>
            </div>
          </div>
        </div>

        <section id="racas">
          <div className="wrap">
            <div className="section-head">
              <div className="eyebrow">Encontre seu companheiro</div>
              <h2>Raças que roubam corações</h2>
              <p>
                Cada cão tem seu jeitinho especial. Pesquise e conheça algumas raças populares.
              </p>
            </div>
            <div className="breed-tools">
              <input
                type="search"
                placeholder="🔎  Buscar uma raça..."
                aria-label="Buscar raça"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <div className="grid">
              {visible.map((breed) => (
                <article className="breed" key={breed.name}>
                  <img src={breed.image} alt={breed.alt} loading="lazy" />
                  <div className="breed-info">
                    <h3>{breed.name}</h3>
                    <p>{breed.text}</p>
                    <span className="tag">{breed.tag}</span>
                  </div>
                </article>
              ))}
              {visible.length === 0 && (
                <p className="empty">Não encontramos essa raça. Tente outra busca!</p>
              )}
            </div>
          </div>
        </section>

        <section className="care" id="cuidados">
          <div className="wrap">
            <div className="section-head">
              <div className="eyebrow">Bem-estar em primeiro lugar</div>
              <h2>Cuidados para uma vida feliz</h2>
              <p>
                Pequenas atitudes diárias fazem uma grande diferença na saúde do seu melhor amigo.
              </p>
            </div>
            <div className="care-grid">
              {CARE.map((item) => (
                <div className="care-card" key={item.title}>
                  <div className="care-icon">{item.icon}</div>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="adocao">
          <div className="wrap adopt">
            <img src={adocaoImg} alt="Cachorro esperando por uma família" loading="lazy" />
            <div>
              <div className="eyebrow">Mude uma vida</div>
              <h2>Seu melhor amigo pode estar esperando por você.</h2>
              <p>
                Adotar é um compromisso de amor para toda a vida. Antes de receber um cão, pense no
                tempo, espaço e cuidado que você poderá oferecer.
              </p>
              <ul>
                <li>Conheça o animal e sua personalidade.</li>
                <li>Prepare um ambiente seguro e acolhedor.</li>
                <li>Considere os custos e os cuidados ao longo dos anos.</li>
              </ul>
              <a
                className="cta"
                href="https://www.adotepetz.com.br/"
                target="_blank"
                rel="noopener"
              >
                Conhecer opções de adoção ↗
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap foot">
          <div>
            <a className="brand" href="#">
              🐾 Mundo dos <span style={{ color: "#ffb486" }}>Cães</span>
            </a>
            <p>Feito com carinho para quem ama os animais.</p>
          </div>
          <p>© 2026 Mundo dos Cães</p>
        </div>
      </footer>
    </div>
  );
}

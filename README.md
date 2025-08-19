# Sistema Imobiliário

## Sobre o projeto

O **Sistema Imobiliário** é uma plataforma web completa para a gestão de imóveis, imobiliárias parceiras, corretores e usuários. Desenvolvido com tecnologias modernas, o sistema oferece um painel administrativo robusto para operações internas e uma interface pública elegante para a exibição do portfólio de imóveis.

A aplicação foi projetada para ser escalável, segura e em tempo real, utilizando o Firebase como backend, garantindo que os dados estejam sempre atualizados.

---

## ✨ Principais Funcionalidades

- **Painel Administrativo:** Uma área restrita para gerenciamento completo dos dados do sistema.
- **Gestão de Imóveis:** CRUD (Criar, Ler, Atualizar, Deletar) completo para propriedades, com detalhes como status (disponível, vendido), valor, comissão, etc.
- **Gestão de Imobiliárias e Corretores:** Cadastro e gerenciamento de parceiros e seus corretores, com acompanhamento de performance de vendas.
- **Gestão de Usuários:** Controle de usuários do sistema, com permissão para ativar/desativar contas.
- **Autenticação Segura:** Sistema de login, registro e recuperação de senha para administradores.
- **Dashboard de Resultados:** Painel com métricas e indicadores de performance em tempo real, como total de vendas, imóveis cadastrados e comparativos mensais.
- **Páginas Públicas:**
  - **Home:** Apresentação da empresa, com seções de parceiros em destaque e portfólio de imóveis.
  - **Portfólio de Imóveis:** Galeria de imóveis com filtros, busca e paginação infinita.
  - **Página de Parceiros:** Listagem das imobiliárias parceiras com informações de contato.
- **Validação e Formatação:** Funções utilitárias para formatar e validar dados como CPF, telefone e valores monetários, garantindo a consistência dos dados.

---

## 🚀 Stack Tecnológica

### Frontend

- **[React 19](https://react.dev/)** - Biblioteca JavaScript para construção de interfaces
- **[Vite](https://vitejs.dev/)** - Build tool e servidor de desenvolvimento ultrarrápido
- **[React Router DOM](https://reactrouter.com/)** - Roteamento para aplicações React

### Estilização

- **[Tailwind CSS](https://tailwindcss.com/)** - Framework CSS utility-first
- **[Radix UI](https://www.radix-ui.com/)** - Componentes primitivos acessíveis
- **[Lucide React](https://lucide.dev/)** - Ícones SVG personalizáveis
- **[React Icons](https://react-icons.github.io/react-icons/)** - Biblioteca de ícones

### Backend & Database

- **[Firebase](https://firebase.google.com/)** - Plataforma completa do Google
  - **Firestore** - Banco de dados NoSQL em tempo real
  - **Authentication** - Sistema de autenticação
  - **Storage** - Armazenamento de arquivos

### Ferramentas de Desenvolvimento

- **[ESLint](https://eslint.org/)** - Linter para JavaScript/TypeScript
- **[TypeScript](https://www.typescriptlang.com/)** - Superset tipado do JavaScript

### Utilitários

- **[class-variance-authority](https://cva.style/)** - Utilitário para variantes de classes CSS
- **[clsx](https://github.com/lukeed/clsx)** - Utilitário para concatenação condicional de classes
- **[tailwind-merge](https://github.com/dcastil/tailwind-merge)** - Merge inteligente de classes Tailwind

---

## 📋 Scripts Disponíveis

```bash
# Desenvolvimento - inicia servidor local na porta 5173
npm run dev

# Build - gera versão otimizada para produção
npm run build

# Lint - executa verificação de código com ESLint
npm run lint

# Preview - visualiza a build de produção localmente
npm run preview
```

---

## 👨‍💻 Guia do Desenvolvedor

Siga os passos abaixo para configurar e executar o ambiente de desenvolvimento localmente.

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão 22.15 ou superior)
- [npm](https://www.npmjs.com/) ou [yarn](https://yarnpkg.com/)

### Instalação

1.  **Clone o repositório:**

    ```bash
    git clone https://github.com/Lucashackd/Imobiliaria
    cd sistema-imobiliario
    ```

2.  **Instale as dependências:**

    ```bash
    npm install
    ```

3.  **Configure as variáveis de ambiente:**

    Crie um arquivo `.env.local` na raiz do projeto com as credenciais do Firebase:

    ```env
    # Arquivo .env.local
    # Substitua pelos dados do seu projeto no Firebase Console

    VITE_FIREBASE_API_KEY="sua_api_key_aqui"
    VITE_FIREBASE_AUTH_DOMAIN="seu_projeto.firebaseapp.com"
    VITE_FIREBASE_PROJECT_ID="seu_project_id"
    VITE_FIREBASE_STORAGE_BUCKET="seu_projeto.appspot.com"
    VITE_FIREBASE_MESSAGING_SENDER_ID="seu_sender_id"
    VITE_FIREBASE_APP_ID="seu_app_id"
    ```

    > ⚠️ **Importante**: Nunca commit o arquivo `.env.local` no controle de versão. Ele já está incluído no `.gitignore`.

### Estrutura do Projeto

O projeto segue uma arquitetura modular e bem organizada, facilitando a manutenção e escalabilidade:

```
sistema-imobiliario/
├── public/                     # Arquivos estáticos e recursos públicos
│   ├── hero1.webp             # Imagens otimizadas para a seção hero
│   ├── hero2.webp
│   ├── logo-empresa.webp
│   ├── logo-short.webp
│   └── robots.txt
├── src/
│   ├── components/            # Componentes reutilizáveis
│   │   ├── Admin/            # Componentes específicos da área administrativa
│   │   │   ├── CrudCorretores.jsx     # CRUD para gerenciar corretores
│   │   │   ├── CrudImobiliarias.jsx   # CRUD para gerenciar imobiliárias
│   │   │   ├── CrudImoveis.jsx        # CRUD para gerenciar imóveis
│   │   │   └── CrudUsuarios.jsx       # CRUD para gerenciar usuários
│   │   ├── Home/             # Componentes da página inicial
│   │   │   ├── DashboardSkeleton.jsx  # Skeleton para carregamento do dashboard
│   │   │   ├── Footer.jsx             # Rodapé da aplicação
│   │   │   ├── Header.jsx             # Cabeçalho/navegação principal
│   │   │   ├── MiniCards.jsx          # Cards de estatísticas do dashboard
│   │   │   ├── MiniCardSkeleton.jsx   # Skeleton para mini cards
│   │   │   ├── PropertyCard.jsx       # Card de exibição de imóvel
│   │   │   └── PropertyCardSkeleton.jsx
│   │   ├── Partners/         # Componentes relacionados aos parceiros
│   │   │   ├── PartnerCard.jsx        # Card de parceiro/imobiliária
│   │   │   ├── PartnerSkeleton.jsx
│   │   │   └── PartnersSkeleton.jsx
│   │   ├── ui/               # Componentes de interface reutilizáveis
│   │   │   ├── button.jsx             # Componente de botão personalizado
│   │   │   ├── card.jsx               # Componente de card base
│   │   │   ├── LoadingComponents.jsx  # Componentes de loading
│   │   │   ├── NetworkStatusAlert.jsx # Alerta de status da rede
│   │   │   ├── PageSkeleton.jsx       # Skeleton para páginas completas
│   │   │   ├── progress.jsx           # Barra de progresso
│   │   │   ├── ScrollToTopButton.jsx  # Botão para voltar ao topo
│   │   │   └── StarRating.jsx         # Componente de avaliação por estrelas
│   │   ├── ModalEditCorretor.jsx      # Modal para editar corretor
│   │   ├── ModalEditImobiliaria.jsx   # Modal para editar imobiliária
│   │   ├── ModalEditImovel.jsx        # Modal para editar imóvel
│   │   └── ModalShowImovel.jsx        # Modal para visualizar imóvel
│   ├── contexts/             # Gerenciamento de estado global
│   │   ├── authContext.jsx            # Contexto de autenticação
│   │   ├── corretoresContextRealtime.jsx    # Contexto dos corretores em tempo real
│   │   ├── ImobiliariasContextRealtime.jsx  # Contexto das imobiliárias em tempo real
│   │   └── ImoveisContextRealtime.jsx       # Contexto dos imóveis em tempo real
│   ├── hooks/                # Hooks customizados
│   │   ├── useAuth.js                 # Hook para gerenciar autenticação
│   │   ├── useDataReady.js            # Hook para verificar se dados estão prontos
│   │   └── useNetworkStatus.js        # Hook para monitorar status da rede
│   ├── lib/                  # Bibliotecas e utilitários
│   │   ├── formatters.js              # Funções de formatação (CPF, telefone, moeda)
│   │   └── utils.ts                   # Utilitários gerais (Tailwind CSS merge)
│   ├── Screens/              # Páginas/telas da aplicação
│   │   ├── Admin/                     # Área administrativa
│   │   │   └── index.jsx
│   │   ├── Home/                      # Página inicial
│   │   │   ├── dashboard.jsx          # Dashboard com métricas
│   │   │   ├── hero.jsx               # Seção hero da página inicial
│   │   │   ├── index.jsx              # Página principal
│   │   │   ├── partners.jsx           # Seção de parceiros
│   │   │   └── portifolio.jsx         # Seção de portfólio
│   │   ├── Login/                     # Tela de login
│   │   │   └── index.jsx
│   │   ├── Parceiros/                 # Página de parceiros
│   │   │   └── index.jsx
│   │   └── Portifolio/                # Página de portfólio
│   │       └── index.jsx
│   ├── services/             # Serviços e comunicação com APIs
│   │   ├── firebase-auth.js           # Serviços de autenticação Firebase
│   │   └── firebase-users.js          # Serviços de usuários Firebase
│   ├── app.jsx              # Componente principal da aplicação
│   ├── firebase.js          # Configuração do Firebase
│   ├── index.css            # Estilos globais e Tailwind CSS
│   └── main.jsx             # Ponto de entrada da aplicação
├── components.json          # Configuração do shadcn/ui
├── eslint.config.js        # Configuração do ESLint
├── index.html              # Arquivo HTML principal
├── package.json            # Dependências e scripts npm
├── tsconfig.json           # Configuração do TypeScript
├── vercel.json             # Configuração de deploy no Vercel
└── vite.config.js          # Configuração do Vite
```

#### 📁 Descrição dos Diretórios Principais

- **`components/`**: Componentes React reutilizáveis organizados por funcionalidade

  - **`Admin/`**: Componentes CRUD para o painel administrativo
  - **`Home/`**: Componentes da página inicial (header, footer, cards)
  - **`Partners/`**: Componentes relacionados aos parceiros
  - **`ui/`**: Componentes de interface base (botões, cards, skeletons)

- **`contexts/`**: Provedores de contexto React para gerenciamento de estado global

  - Utiliza Firebase Realtime para sincronização automática de dados

- **`hooks/`**: Hooks customizados para lógica reutilizável

  - Autenticação, status da rede, verificação de dados

- **`lib/`**: Funções utilitárias e helpers

  - Formatação de dados (CPF, telefone, moeda)
  - Utilitários para Tailwind CSS

- **`Screens/`**: Páginas principais da aplicação

  - Cada diretório representa uma seção do site

- **`services/`**: Camada de serviços para comunicação com Firebase
  - Separação clara entre lógica de negócio e componentes

#### 🏗️ Padrões de Arquitetura

- **Separation of Concerns**: Cada diretório tem uma responsabilidade específica
- **Component Composition**: Componentes pequenos e reutilizáveis
- **Context Pattern**: Estado global gerenciado via React Context
- **Custom Hooks**: Lógica reutilizável extraída em hooks personalizados
- **Service Layer**: Abstração da comunicação com APIs externas

---

## 📖 Manual de Uso (Usuário Final)

Este manual descreve como um usuário administrador pode utilizar o sistema.

### Acesso ao Sistema

1.  Acesse a página de login através do link fornecido ou clicando em "Entrar" no cabeçalho do site.
2.  Insira seu e-mail e senha. Caso não tenha uma conta, um outro administrador precisará criá-la para você.
3.  Se esquecer a senha, utilize a opção "Esqueceu a senha?" para redefini-la por e-mail.

### Área Pública

- **Página Inicial:** Tenha uma visão geral dos imóveis em destaque e das imobiliárias parceiras.
- **Dashboard:** Tenha uma visão dos principais indicadores de performance.
- **Imóveis (Portifólio):** Navegue por todos os imóveis disponíveis. Use a barra de busca para encontrar imóveis por cidade, bairro ou título. Utilize os filtros para refinar sua busca por tipo, dormitórios, etc.
- **Parceiros:** Veja a lista de imobiliárias parceiras e entre em contato diretamente através do botão de WhatsApp.

### Painel Administrativo

Após o login, você será redirecionado para o painel administrativo.

#### 1. Gerenciamento de Imóveis

- **Para Adicionar:** Vá para a aba "Imóveis" e clique em "Adicionar Imóvel". Preencha todos os campos do formulário e salve.
- **Para Editar/Visualizar:** Na lista de imóveis, clique no card do imóvel desejado. Um modal se abrirá com todos os detalhes. Clique no botão para editar ou no botão para excluir.
- **Marcar como Vendido:** Ao editar um imóvel, altere o status para "Vendido" e preencha os dados da venda (imobiliária e corretor).

#### 2. Gerenciamento de Imobiliárias

- **Para Adicionar:** Na aba "Imobiliárias", clique em "Adicionar Imobiliária", preencha os dados e salve.
- **Para Editar/Excluir:** Clique no botão correspondente.

#### 3. Gerenciamento de Corretores

- **Para Adicionar:** Na aba "Corretores", clique em "Adicionar Corretor". É necessário selecionar a imobiliária à qual ele pertence (pode ser Autônomo).
- **Para Editar/Excluir:** O processo é similar ao de imobiliárias, utilizando os botões no card do corretor.

#### 4. Gerenciamento de Usuários

- **Para Adicionar:** Na aba "Usuários", clique em "Adicionar Usuário". Preencha nome, e-mail, CPF e senha (pelo menos 6 dígitos quaisquer).
- **Para Desativar/Excluir:** Utilize os botões de ação no card do usuário.
  - **Importante:** Você não pode desativar ou excluir sua própria conta.

### Sair do Sistema (Logout)

Para sair da sua conta, clique no botão "Sair" localizado no canto superior direito do cabeçalho.

---

### Convenções de Código

- Use **camelCase** para variáveis e funções
- Use **PascalCase** para componentes React
- Mantenha componentes pequenos e focados em uma responsabilidade
- Adicione comentários para lógicas complexas
- Siga os padrões do ESLint configurado

### Commits

Use commits semânticos seguindo o padrão:

```
feat: adiciona nova funcionalidade
fix: corrige bug
docs: atualiza documentação
style: mudanças de formatação
refactor: refatoração de código
test: adiciona ou modifica testes
```

---

## 🐛 Issues e Suporte

Se encontrar algum problema ou tiver sugestões:

1. Verifique se o issue já não foi reportado
2. Crie um novo issue com:
   - Descrição clara do problema
   - Passos para reproduzir
   - Screenshots (se aplicável)
   - Informações do ambiente (browser, OS)

---

## 📄 Licença

Este projeto está disponível sob licença MIT. Consulte o arquivo LICENSE para mais detalhes.

---

## 👥 Equipe

- **Desenvolvedor Principal**: [Lucas](https://github.com/Lucashackd)
- **Cliente**: Sistema Imobiliário

---

**Última atualização**: Agosto 2025

# Catálogo Online - Lane Conceito

![Demonstração do Catálogo](https://via.placeholder.com/700x350.png?text=Demonstra%C3%A7%C3%A3o+do+Projeto)

Este é um projeto de catálogo de produtos online desenvolvido para a "Lane Conceito". A plataforma permite que os usuários visualizem os produtos disponíveis, pesquisem por itens específicos, adicionem produtos a uma sacola de compras virtual e finalizem o pedido enviando a lista de compras diretamente para o WhatsApp da loja.

O projeto foi construído com tecnologias web modernas, utilizando HTML, CSS e JavaScript no front-end, e integrando o **Supabase** como um serviço de back-end para gerenciar os produtos e banners de forma dinâmica.

## ✨ Funcionalidades Principais

*   **Listagem Dinâmica de Produtos:** Os produtos são carregados a partir de um banco de dados (Supabase), permitindo fácil gerenciamento (adição, remoção e edição) sem a necessidade de alterar o código do site.
*   **Banner Rotativo:** Exibe banners promocionais que também são carregados dinamicamente do Supabase.
*   **Busca de Produtos em Tempo Real:** Campo de busca com *debounce* para filtrar e encontrar produtos específicos de forma eficiente, sem sobrecarregar as requisições.
*   **Sacola de Compras Interativa:** Os usuários podem adicionar e remover produtos da sacola, que atualiza o valor total do pedido em tempo real.
*   **Integração com WhatsApp:** Um botão permite que o cliente envie o pedido formatado (lista de itens e valor total) diretamente para o número de WhatsApp da loja.
*   **Design Responsivo:** Interface adaptável para uma boa experiência de uso em desktops e dispositivos móveis.

## 🚀 Tecnologias Utilizadas

*   **Front-end:**
    *   HTML5
    *   CSS3
    *   JavaScript (ES6+)
*   **Back-end como Serviço (BaaS):**
    *   **Supabase:** Utilizado para o banco de dados PostgreSQL e para servir os dados dos produtos e banners via API.
*   **Bibliotecas e Ferramentas:**
    *   `@supabase/supabase-js`: Cliente oficial do Supabase para interagir com a API.
    *   **Font Awesome:** Para os ícones da interface (busca, sacola, redes sociais).
    *   **Google Fonts:** Para a tipografia do projeto (família Poppins).

## ⚙️ Como Configurar e Rodar o Projeto Localmente

Para executar este projeto em sua máquina local, siga os passos abaixo:

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/seu-usuario/seu-repositorio.git
    ```

2.  **Navegue até o diretório do projeto:**
    ```bash
    cd seu-repositorio
    ```

3.  **Configuração do Supabase:**
    *   Crie uma conta gratuita no Supabase.
    *   Crie um novo projeto.
    *   No **SQL Editor**, crie as tabelas `products` e `banners`. Você pode usar os seguintes comandos SQL como base:
      ```sql
      -- Tabela de produtos
      CREATE TABLE products (
        id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        name TEXT NOT NULL,
        description TEXT,
        price NUMERIC(10, 2) NOT NULL,
        image_url TEXT
      );

      -- Tabela de banners
      CREATE TABLE banners (
        id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
        image_url TEXT NOT NULL,
        alt_text TEXT,
        display_order INT
      );

      -- Habilita o acesso de leitura anônimo para as tabelas
      ALTER TABLE products ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Enable read access for all users" ON products FOR SELECT USING (true);

      ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
      CREATE POLICY "Enable read access for all users" ON banners FOR SELECT USING (true);
      ```
    *   Insira alguns dados de exemplo nas tabelas `products` e `banners` através da interface do Supabase.
    *   Vá para `Project Settings` > `API` e copie a **URL do Projeto** e a **Chave anônima (public key)**.

4.  **Configure as credenciais no JavaScript:**
    *   Abra o arquivo `script.js`.
    *   Encontre as constantes `SUPABASE_URL` e `SUPABASE_ANON_KEY` e substitua os valores pelos que você copiou do seu projeto Supabase.

5.  **Abra o projeto no navegador:**
    *   Abra o arquivo `index.html` em seu navegador de preferência. Os produtos e banners da sua base de dados Supabase deverão ser carregados na página.

## 📂 Estrutura do Projeto

```
/
├── index.html      # Arquivo principal da estrutura HTML
├── style.css       # Arquivo de estilização (cores, layout, fontes)
├── script.js       # Arquivo com a lógica do front-end (API, sacola, eventos)
└── README.md       # Este arquivo
```

---

*Este README foi gerado com base nos arquivos do projeto.*
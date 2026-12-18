# Pauta

Quadro de tarefas em três colunas (**A fazer**, **Em andamento** e **Concluído**), feito com **HTML, CSS e JavaScript puro**, sem frameworks nem bibliotecas.

> 📸 Adicione aqui uma captura de tela ou GIF do projeto: `![Pauta](docs/screenshot.png)`

🔗 **Demo:** `https://SEU-USUARIO.github.io/pauta/` *(depois de ativar o GitHub Pages)*

## Funcionalidades

- Criar tarefas com título, prioridade (alta, média, baixa) e prazo
- Mover tarefas entre colunas por **arrastar e soltar** ou pelos botões de seta (funciona com teclado)
- Reordenar tarefas dentro da mesma coluna
- Editar o título no próprio cartão (Enter salva, Esc cancela)
- Excluir e limpar concluídas, com opção de **desfazer**
- Busca por título e filtro por prioridade
- Medidor de progresso que resume o quadro
- Tema claro e escuro (respeita a preferência do sistema)
- Dados salvos no `localStorage`, sincronizados entre abas
- Layout responsivo, foco visível no teclado e respeito a `prefers-reduced-motion`

## Tecnologias e conceitos praticados

| Área | O que foi usado |
| --- | --- |
| HTML | Estrutura semântica, `<template>`, formulário, `aria-label` e regiões `aria-live` |
| CSS | Variáveis CSS (tokens de tema), Grid, Flexbox, media queries, tema escuro |
| JavaScript | Módulo em IIFE, delegação de eventos, API de Drag and Drop, `localStorage`, `FormData`, `toLocaleDateString` |
| Boas práticas | DOM seguro (`textContent`, sem `innerHTML`), validação dos dados salvos, acessibilidade |

## Como rodar

Não há instalação. Baixe ou clone o repositório e abra o `index.html` no navegador.

```bash
git clone https://github.com/SEU-USUARIO/pauta.git
cd pauta
# abra o index.html no navegador, ou use uma extensão como o Live Server do VS Code
```

## Estrutura

```
pauta/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
├── LICENSE
└── README.md
```

## Publicar no GitHub Pages

1. No repositório, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch `main` e a pasta `/ (root)`, e salve.
4. Em alguns minutos o site estará no endereço da demo acima.

## Próximos passos

- [ ] Exportar e importar tarefas em JSON
- [ ] Etiquetas personalizadas
- [ ] Testes automatizados da lógica (Jest ou Vitest)
- [ ] Migrar para React ou outro framework, para comparar as abordagens

## Autor

**Flávio Nascimento Valentim**, estudante de Ciência da Computação.

## Licença

Distribuído sob a licença MIT. Veja o arquivo [LICENSE](LICENSE).

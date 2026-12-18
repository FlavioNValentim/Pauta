# Pauta

Quadro de tarefas em três colunas (**A fazer**, **Em andamento** e **Concluído**), feito com **HTML, CSS e JavaScript puro**, sem frameworks nem bibliotecas.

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

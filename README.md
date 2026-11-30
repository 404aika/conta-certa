# Conta Certa

Aplicação web mobile-first (PWA) para acompanhamento de compras de supermercado em tempo real, com leitura de preços diretamente das etiquetas de prateleira via reconhecimento óptico de caracteres (OCR) e controle de teto de gastos.

## Problema e Contexto de Uso

Fazer compras com um orçamento definido (como saldo de vale-alimentação ou limite semanal) exige acompanhar o valor acumulado antes de chegar ao caixa. Calculadoras comuns não lidam bem com itens vendidos por quilo, promoções de atacado ("Leve 3, Pague 2") ou alterações rápidas de quantidade ao longo dos corredores, além de não oferecerem histórico conferível.

O **Conta Certa** foi projetado para resolver esse fluxo com agilidade, legibilidade sob iluminação intensa de supermercado e funcionamento offline.

## Decisões de Interface e Experiência (UI/UX)

- **Estética Utilitária Tátil:** Paleta clara inspirada em papel térmico de cupom fiscal (`#F7F7F5`) com alto contraste (`#18181B`) para evitar reflexos em telas sob luz fluorescente.
- **Alinhamento Numérico Tabular:** Uso da fonte monoespaçada `IBM Plex Mono` com `tabular-nums` para valores financeiros, mantendo centavos alinhados verticalmente como em uma nota fiscal.
- **Ergonomia de Uma Mão Só:** Ações principais (`Ler Etiqueta` e `Digitar Valor`) e o totalizador ficam ancorados na base da tela, dentro da zona de alcance natural do polegar.
- **Prevenção de Erros:** Exclusão de itens acompanhada de barra temporária com opção de desfazer, e nomeação automática sequencial (`Item 01`, `Item 02`) quando o usuário opta por não digitar a descrição do produto.

## Arquitetura e Decisões Técnicas

- **Precisão Financeira em Centavos:** Todos os preços e subtotais são armazenados e calculados internamente como números inteiros (centavos), eliminando imprecisões de ponto flutuante do JavaScript e convertendo para `BRL` apenas na camada de exibição.
- **OCR Local com Pré-processamento:** A leitura de etiquetas utiliza a API nativa de câmera (`getUserMedia`) com recorte restrito à área da mira (ROI) para reduzir ruído visual. Antes da extração via **Tesseract.js**, o recorte passa por conversão em escala de cinza e ajuste de contraste via **HTML5 Canvas**, seguido de filtragem por expressão regular (Regex) para isolar valores monetários.
- **Persistência Offline:** Estado do carrinho ativo, meta de orçamento e histórico de recibos finalizados são persistidos automaticamente no `localStorage`, garantindo continuidade mesmo em corredores sem sinal de internet.

## Funcionalidades Principais

- **Leitura de Etiquetas (Câmera e Upload):** Captura o preço da gôndola pela câmera do dispositivo ou por imagem enviada, abrindo uma gaveta de confirmação rápida.
- **Três Modos de Cálculo:**
  - *Unidade:* Multiplicação simples com controle rápido de quantidade.
  - *Por Peso (Kg):* Cálculo baseado no preço por quilo e peso informado na balança.
  - *Promoção:* Cálculo automático de pacotes promocionais (ex: Leve 3, Pague 2) somando eventuais unidades avulsas.
- **Monitoramento de Orçamento:** Barra de progresso dinâmica que sinaliza visualmente quando os gastos atingem 85% do limite definido ou ultrapassam o teto.
- **Conferência no Caixa e Histórico:** Geração de resumo em formato de cupom fiscal para validação no caixa e arquivamento local das compras encerradas.

## Stack Tecnológica

- **React 19 + TypeScript**
- **Vite**
- **Tesseract.js** (OCR no navegador)
- **HTML5 Canvas API** (tratamento de imagem)
- **Lucide React** (iconografia linear)
- **CSS3** (variáveis nativas e layout responsivo mobile-first)

## Como Executar Localmente

```bash
# Clonar o repositório
git clone [https://github.com/404aika/conta-certa.git](https://github.com/404aika/conta-certa.git)

# Acessar a pasta do projeto
cd conta-certa

# Instalar as dependências
npm install

# Iniciar o servidor de desenvolvimento
npm run dev
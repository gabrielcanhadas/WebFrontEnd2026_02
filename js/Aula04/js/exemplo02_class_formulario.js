/*
  MÉTODOS DE ARRAY: SINTAXE E FINALIDADE
--------------------------------------------------------------------------------
  map() transforma cada elemento do array e devolve um novo array do mesmo
  tamanho. Use quando quiser converter os dados para outro formato.

  Sintaxe: const novoArray = array.map((elemento, indice) => transformação);
  
  Neste exemplo: transforma cada produto em um elemento <li> da lista.

--------------------------------------------------------------------------------
  filter() testa cada elemento e devolve um novo array apenas com os elementos
  que atendem à condição. Use quando quiser selecionar ou remover itens.

  Sintaxe: const selecionados = array.filter((elemento, indice) => condição);
  
  Neste exemplo: seleciona produtos válidos e remove da lista o produto excluído.

--------------------------------------------------------------------------------
  reduce() percorre o array e combina os elementos em um único resultado, como
  um número, uma string ou um objeto. O segundo argumento é o valor inicial.

  Sintaxe: const resultado = array.reduce((acumulador, elemento, indice) => novoAcumulador, valorInicial);
 
  Neste exemplo: soma o valor de todos os produtos em estoque.

  --------------------------------------------------------------------------------
  FLUXO DE EXECUÇÃO DA PÁGINA — sequência de chamadas

  CARREGAMENTO
  1. O navegador executa este script depois de criar o HTML; as referências ao
     formulário e à área de resultado são obtidas com getElementById().
  2. A inicialização de 'produtos' chama carregarProdutos(). Essa função lê a
     chave produtosCadastrados do localStorage, converte o JSON e usa map() para
     recriar cada objeto como uma instância de Produto. Se não houver dados ou
     o JSON estiver inválido, retorna um array vazio.
  3. Os listeners de submit e click são registrados.
  4. atualizarLista() é chamada no fim do script para desenhar os dados iniciais.

  CADASTRO DE UM PRODUTO
  1. O envio do formulário dispara o listener submit; event.preventDefault()
     impede o recarregamento da página.
  2. FormData lê os campos e new Produto(...) cria o produto.
  3. produtos.push(produto) acrescenta o item ao array.
  4. salvarProdutos() converte o array em JSON e grava no localStorage.
  5. atualizarLista() limpa a área de resultado e monta novamente o cabeçalho,
     a lista e o resumo. Depois, o formulário é resetado e o foco volta ao nome.

  LIMPAR A LISTA
  1. O clique em "Limpar lista" é recebido pelo listener click de resultado.
  2. O listener identifica data-acao="limpar" e define produtos como array vazio.
  3. salvarProdutos() grava o array vazio; atualizarLista() mostra a mensagem de
     lista vazia e retorna antes de executar map() e reduce().

  EXCLUIR UM ITEM
  1. O clique em "Excluir" chega ao mesmo listener click; o botão informa o id
     do produto por meio de data-id.
  2. filter() cria um array sem o produto cujo id foi escolhido.
  3. salvarProdutos() persiste o array novo e atualizarLista() redesenha a lista.

  GERAÇÃO DA SOMA DO ESTOQUE
  1. Dentro de atualizarLista(), filter() seleciona os produtos com quantidade
     maior que zero. Se não houver nenhum, a função mostra a lista vazia e retorna.
  2. map() transforma cada produto visível em um elemento <li>.
  3. reduce() percorre os produtos visíveis e acumula preço com desconto ×
     quantidade, começando em zero. O total é formatado e exibido na página.
*/
*/

// -----------------------------------------------------------------------------
// 1. Modelo de dados
// A classe reúne os dados de um produto e a regra para calcular seu preço final.
// -----------------------------------------------------------------------------
const CHAVE_PRODUTOS = "produtosCadastrados";

class Produto {
  constructor(nome, preco, quantidade, desconto = 0, id = crypto.randomUUID()) {
    this.id = id;
    this.nome = nome;
    this.preco = preco;
    this.quantidade = quantidade;
    this.desconto = desconto;
  }

  aplicarDesconto() {
    return this.preco * (1 - this.desconto / 100);
  }
}

// -----------------------------------------------------------------------------
// 2. Elementos da página e dados iniciais
// -----------------------------------------------------------------------------
const form = document.getElementById("formProduto");
const resultado = document.getElementById("resultado");
const campoNome = document.getElementById("nome");
let produtos = carregarProdutos();

// -----------------------------------------------------------------------------
// 3. Persistência e formatação
// O localStorage mantém os produtos disponíveis após recarregar a página.
// -----------------------------------------------------------------------------
function carregarProdutos() {
  try {
    const dados = JSON.parse(localStorage.getItem(CHAVE_PRODUTOS) || "[]");

    // JSON.parse devolve objetos simples; recriamos instâncias da classe Produto.
    return Array.isArray(dados)
      ? dados.map((produto) => new Produto(
          produto.nome,
          Number(produto.preco),
          Number(produto.quantidade) || 1,
          Number(produto.desconto || 0),
          produto.id
        ))
      : [];
  } catch {
    // Se o conteúdo salvo estiver inválido, a aplicação começa com uma lista vazia.
    return [];
  }
}

function salvarProdutos() {
  localStorage.setItem(CHAVE_PRODUTOS, JSON.stringify(produtos));
}

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// -----------------------------------------------------------------------------
// 4. Renderização da lista
// FILTER seleciona os produtos válidos; MAP cria seus elementos; REDUCE soma
// o valor do estoque usando preço com desconto multiplicado pela quantidade.
// -----------------------------------------------------------------------------
function atualizarLista() {
  resultado.replaceChildren();

  // Cabeçalho da lista e ação para remover todos os produtos.
  const cabecalho = document.createElement("div");
  cabecalho.className = "lista-cabecalho";

  const titulo = document.createElement("h2");
  titulo.textContent = "Produtos cadastrados";
  cabecalho.append(titulo);

  if (produtos.length > 0) {
    const limpar = document.createElement("button");
    limpar.type = "button";
    limpar.className = "botao-limpar";
    limpar.dataset.acao = "limpar";
    limpar.textContent = "Limpar lista";
    cabecalho.append(limpar);
  }
  resultado.append(cabecalho);

  // FILTER: mantém somente registros com quantidade maior que zero.
  const produtosVisiveis = produtos.filter((produto) => Number(produto.quantidade) > 0);

  if (produtosVisiveis.length === 0) {
    const mensagem = document.createElement("p");
    mensagem.className = "lista-vazia";
    mensagem.textContent = "Nenhum produto cadastrado.";
    resultado.append(mensagem);
    return;
  }

  const lista = document.createElement("ul");
  lista.className = "lista-produtos";

  // MAP: converte cada objeto Produto em um <li> com detalhes e botão de exclusão.
  const itens = produtosVisiveis.map((produto) => {
    const item = document.createElement("li");
    item.className = "item-produto";

    const detalhes = document.createElement("div");
    detalhes.className = "detalhes-produto";

    const nome = document.createElement("strong");
    nome.textContent = produto.nome;

    const resumo = document.createElement("span");
    resumo.textContent = `${produto.quantidade} un. · ${formatarPreco(produto.aplicarDesconto())} cada`;
    detalhes.append(nome, resumo);

    const excluir = document.createElement("button");
    excluir.type = "button";
    excluir.className = "botao-excluir";
    excluir.dataset.acao = "excluir";
    excluir.dataset.id = produto.id;
    excluir.setAttribute("aria-label", `Excluir ${produto.nome}`);
    excluir.textContent = "Excluir";

    item.append(detalhes, excluir);
    return item;
  });

  lista.append(...itens);
  resultado.append(lista);

  // REDUCE: reduz a lista a um único número, o valor total do estoque.
  const valorTotal = produtosVisiveis.reduce((total, produto) => {
    return total + produto.aplicarDesconto() * Number(produto.quantidade);
  }, 0);

  const resumoTotal = document.createElement("p");
  resumoTotal.className = "resumo-total";
  resumoTotal.textContent = `Valor total do estoque: ${formatarPreco(valorTotal)}`;
  resultado.append(resumoTotal);
}

// -----------------------------------------------------------------------------
// 5. Eventos do formulário e da lista
// -----------------------------------------------------------------------------
form.addEventListener("submit", (event) => {
  event.preventDefault();

  // FormData coleta os campos pelo atributo name definido no HTML.
  const dados = new FormData(form);
  const produto = new Produto(
    String(dados.get("nome")).trim(),
    Number(dados.get("preco")),
    Number(dados.get("quantidade")),
    Number(dados.get("desconto")) || 0
  );

  produtos.push(produto);
  salvarProdutos();
  atualizarLista();
  form.reset();
  document.getElementById("quantidade").value = "1";
  campoNome.focus();
});

// Um único listener na seção trata cliques nos botões da lista (delegação).
resultado.addEventListener("click", (event) => {
  const botao = event.target.closest("button[data-acao]");
  if (!botao) return;

  if (botao.dataset.acao === "limpar") {
    produtos = [];
  } else if (botao.dataset.acao === "excluir") {
    // FILTER: cria um novo array que não contém o produto escolhido.
    produtos = produtos.filter((produto) => produto.id !== botao.dataset.id);
  }

  salvarProdutos();
  atualizarLista();
});

// Desenha a lista inicial com os produtos recuperados do localStorage.
atualizarLista();

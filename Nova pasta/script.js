let saldoBase = Number(localStorage.getItem("saldoBase")) || 0;
let movimentos = JSON.parse(localStorage.getItem("movimentos")) || [];

let graficoLinha, graficoBarra, graficoPizza;

const saldoAtual = document.getElementById("saldoAtual");
const lista = document.getElementById("lista");

document.getElementById("btnSaldo").onclick = salvarSaldo;
document.getElementById("btnAdicionar").onclick = adicionar;

function salvarSaldo(){
  const valor = Number(document.getElementById("saldoInicial").value);
  if(valor <= 0) return alert("Digite um saldo válido");
  saldoBase = valor;
  salvar();
}

function adicionar(){
  const descricao = descricaoInput.value;
  const valor = Number(valorInput.value);
  const tipo = tipoInput.value;

  if(!descricao || !valor) return alert("Preencha tudo");

  const agora = new Date();

  movimentos.push({
    id: Date.now(),
    descricao,
    valor,
    tipo,
    dataHora: agora.toLocaleString("pt-BR")
  });

  descricaoInput.value = "";
  valorInput.value = "";

  salvar();
}

function remover(id){
  movimentos = movimentos.filter(m => m.id !== id);
  salvar();
}

function calcularSaldo(){
  return movimentos.reduce((total,m)=>{
    return total + (m.tipo === "entrada" ? m.valor : -m.valor);
  }, saldoBase);
}

function salvar(){
  localStorage.setItem("saldoBase", saldoBase);
  localStorage.setItem("movimentos", JSON.stringify(movimentos));
  render();
}

function render(){
  lista.innerHTML = "";
  movimentos.forEach(m=>{
    lista.innerHTML += `
      <div class="item">
        <div>
          <strong>${m.descricao}</strong>
          <small>${m.dataHora}</small>
        </div>
        <div class="${m.tipo}">
          ${m.tipo==="entrada" ? "+" : "-"}R$ ${m.valor}
          <span onclick="remover(${m.id})">🗑️</span>
        </div>
      </div>
    `;
  });

  saldoAtual.innerText = calcularSaldo().toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
  atualizarGraficos();
}

function atualizarGraficos(){
  let entradas=0, saidas=0;
  let saldoTemp = saldoBase;
  let historico = [];

  movimentos.forEach(m=>{
    if(m.tipo==="entrada"){ entradas+=m.valor; saldoTemp+=m.valor }
    else{ saidas+=m.valor; saldoTemp-=m.valor }
    historico.push(saldoTemp);
  });

  graficoLinha?.destroy();
  graficoBarra?.destroy();
  graficoPizza?.destroy();

  graficoBarra = new Chart(graficoBarraEl,{
    type:"bar",
    data:{
      labels:["Entradas","Saídas"],
      datasets:[{
        data:[entradas,saidas],
        backgroundColor:["#22c55e","#ef4444"]
      }]
    }
  });

  graficoPizza = new Chart(graficoPizzaEl,{
    type:"doughnut",
    data:{
      labels:["Entradas","Saídas"],
      datasets:[{ data:[entradas,saidas], backgroundColor:["#22c55e","#ef4444"] }]
    }
  });

  graficoLinha = new Chart(graficoLinhaEl,{
    type:"line",
    data:{
      labels: movimentos.map(m=>m.dataHora),
      datasets:[{
        label:"Saldo",
        data: historico,
        fill:true,
        borderColor:"#6366f1",
        backgroundColor:"rgba(99,102,241,.25)",
        tension:0.4
      }]
    }
  });
}

const descricaoInput = document.getElementById("descricao");
const valorInput = document.getElementById("valor");
const tipoInput = document.getElementById("tipo");
const graficoLinhaEl = document.getElementById("graficoLinha");
const graficoBarraEl = document.getElementById("graficoBarra");
const graficoPizzaEl = document.getElementById("graficoPizza");

render();

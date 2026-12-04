// Gestão Oficina — dados salvos em localStorage (sem backend).
const CHAVE = 'gestao-oficina-v1';

const dadosExemplo = {
  clientes: [
    { id: 1, nome: 'Maria Silva', telefone: '(11) 98765-4321' },
    { id: 2, nome: 'João Santos', telefone: '(11) 91234-5678' },
  ],
  veiculos: [
    { id: 1, clienteId: 1, modelo: 'Onix 2020', placa: 'ABC1D23' },
    { id: 2, clienteId: 2, modelo: 'Gol 2018', placa: 'XYZ9K87' },
  ],
  servicos: [
    { id: 1, veiculoId: 1, descricao: 'Troca de óleo e filtro', valor: 189.9, status: 'concluido' },
    { id: 2, veiculoId: 2, descricao: 'Revisão de freios', valor: 350.0, status: 'andamento' },
  ],
  proximoId: 3,
};

function carregar() {
  const salvo = localStorage.getItem(CHAVE);
  if (salvo) return JSON.parse(salvo);
  localStorage.setItem(CHAVE, JSON.stringify(dadosExemplo));
  return dadosExemplo;
}

let dados = carregar();

function salvar() {
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}

function dinheiro(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function nomeCliente(id) {
  const c = dados.clientes.find((x) => x.id === id);
  return c ? c.nome : '—';
}

function veiculoTexto(id) {
  const v = dados.veiculos.find((x) => x.id === id);
  return v ? `${v.modelo} (${v.placa}) — ${nomeCliente(v.clienteId)}` : '—';
}

function renderizar() {
  document.getElementById('total-clientes').textContent = dados.clientes.length;
  document.getElementById('total-veiculos').textContent = dados.veiculos.length;
  document.getElementById('total-andamento').textContent =
    dados.servicos.filter((s) => s.status === 'andamento').length;
  const receita = dados.servicos
    .filter((s) => s.status === 'concluido')
    .reduce((soma, s) => soma + Number(s.valor), 0);
  document.getElementById('total-receita').textContent = dinheiro(receita);

  const selCliente = document.getElementById('veiculo-cliente');
  selCliente.innerHTML = dados.clientes
    .map((c) => `<option value="${c.id}">${c.nome}</option>`)
    .join('') || '<option value="">Cadastre um cliente primeiro</option>';

  const selVeiculo = document.getElementById('servico-veiculo');
  selVeiculo.innerHTML = dados.veiculos
    .map((v) => `<option value="${v.id}">${veiculoTexto(v.id)}</option>`)
    .join('') || '<option value="">Cadastre um veículo primeiro</option>';

  document.getElementById('lista-servicos').innerHTML = dados.servicos
    .map(
      (s) => `<li>
        <span>${s.descricao} — ${veiculoTexto(s.veiculoId)}<br><strong>${dinheiro(Number(s.valor))}</strong></span>
        <span class="badge">${s.status === 'concluido' ? 'Concluído' : 'Em andamento'}</span>
        <button type="button" data-concluir="${s.id}">Concluir</button>
        <button type="button" data-excluir-servico="${s.id}">Excluir</button>
      </li>`
    )
    .join('') || '<li>Nenhum serviço registrado.</li>';

  document.getElementById('lista-clientes').innerHTML = dados.clientes
    .map((c) => {
      const veiculos = dados.veiculos
        .filter((v) => v.clienteId === c.id)
        .map((v) => `${v.modelo} (${v.placa})`)
        .join(', ');
      return `<li><span><strong>${c.nome}</strong> — ${c.telefone}<br>${veiculos || 'Sem veículo cadastrado'}</span></li>`;
    })
    .join('') || '<li>Nenhum cliente cadastrado.</li>';
}

document.getElementById('form-cliente').addEventListener('submit', (e) => {
  e.preventDefault();
  dados.clientes.push({
    id: dados.proximoId++,
    nome: document.getElementById('cliente-nome').value.trim(),
    telefone: document.getElementById('cliente-telefone').value.trim(),
  });
  salvar();
  e.target.reset();
  renderizar();
});

document.getElementById('form-veiculo').addEventListener('submit', (e) => {
  e.preventDefault();
  dados.veiculos.push({
    id: dados.proximoId++,
    clienteId: Number(document.getElementById('veiculo-cliente').value),
    modelo: document.getElementById('veiculo-modelo').value.trim(),
    placa: document.getElementById('veiculo-placa').value.trim().toUpperCase(),
  });
  salvar();
  e.target.reset();
  renderizar();
});

document.getElementById('form-servico').addEventListener('submit', (e) => {
  e.preventDefault();
  dados.servicos.push({
    id: dados.proximoId++,
    veiculoId: Number(document.getElementById('servico-veiculo').value),
    descricao: document.getElementById('servico-descricao').value.trim(),
    valor: Number(document.getElementById('servico-valor').value),
    status: 'andamento',
  });
  salvar();
  e.target.reset();
  renderizar();
});

document.getElementById('lista-servicos').addEventListener('click', (e) => {
  const concluir = e.target.dataset.concluir;
  const excluir = e.target.dataset.excluirServico;
  if (concluir) {
    dados.servicos.find((s) => s.id === Number(concluir)).status = 'concluido';
  }
  if (excluir) {
    dados.servicos = dados.servicos.filter((s) => s.id !== Number(excluir));
  }
  if (concluir || excluir) {
    salvar();
    renderizar();
  }
});

document.getElementById('btn-reset').addEventListener('click', () => {
  dados = JSON.parse(JSON.stringify(dadosExemplo));
  salvar();
  renderizar();
});

renderizar();

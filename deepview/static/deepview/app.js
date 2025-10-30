document.addEventListener('DOMContentLoaded', function(){
  const layersDiv = document.getElementById('layers');
  const addLayerBtn = document.getElementById('add-layer');
  const canvas = document.getElementById('canvas');
  const inputDimEl = document.getElementById('input-dim');
  const outputDimEl = document.getElementById('output-dim');
  const activationEl = document.getElementById('activation');
  const generateBtn = document.getElementById('generate');
  const previewBtn = document.getElementById('preview');
  const codeArea = document.getElementById('code-area');

  function createLayerControl(units=4){
    const wrap = document.createElement('div');
    wrap.className = 'layer-control';
    const input = document.createElement('input');
    input.type = 'number'; input.min = 0; input.value = units; input.style.width='80px';
    const remove = document.createElement('button'); remove.textContent='Remove';
    remove.style.marginLeft='8px';
    remove.addEventListener('click', ()=>{ wrap.remove(); });
    wrap.appendChild(input); wrap.appendChild(remove);
    return wrap;
  }

  addLayerBtn.addEventListener('click', ()=>{
    layersDiv.appendChild(createLayerControl(8));
  });

  function readSpec(){
    const input_dim = parseInt(inputDimEl.value) || 1;
    const output_dim = parseInt(outputDimEl.value) || 1;
    const activation = activationEl.value || 'relu';
    const hidden_layers = [];
    for(const child of layersDiv.children){
      const n = parseInt(child.querySelector('input').value) || 0;
      if(n>0) hidden_layers.push(n);
    }
    return {input_dim, hidden_layers, output_dim, activation, output_activation: 'sigmoid'};
  }

  function renderCanvas(){
    const spec = readSpec();
    canvas.innerHTML = ''; // Önceki çizimi temizle

    const layers = [spec.input_dim, ...spec.hidden_layers, spec.output_dim];
    const layerLabels = ['input', ...spec.hidden_layers.map(()=>'hidden'), 'output'];
    const layerColumns = [];

    // Katmanları ve nöronları oluştur
    layers.forEach((units, i) => {
      const col = document.createElement('div');
      col.className = 'layer-column';
      const label = document.createElement('div');
      label.className = 'layer-label';
      label.textContent = `${layerLabels[i]} (${units})`;
      col.appendChild(label);

      const neuronContainer = document.createElement('div');
      neuronContainer.className = 'neuron-container';
      for (let j = 0; j < units; j++) {
        const n = document.createElement('div');
        n.className = 'neuron';
        neuronContainer.appendChild(n);
      }
      col.appendChild(neuronContainer);
      canvas.appendChild(col);
      layerColumns.push(col);
    })

    // Çizimden sonra bağlantıları (çizgileri) ekle
    requestAnimationFrame(() => {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '100%');
      svg.setAttribute('height', '100%');
      Object.assign(svg.style, {
        position: 'absolute', top: '0', left: '0', pointerEvents: 'none', zIndex: '-1'
      });

      const canvasRect = canvas.getBoundingClientRect();

      for (let i = 0; i < layerColumns.length - 1; i++) {
        const fromNeurons = layerColumns[i].querySelectorAll('.neuron');
        const toNeurons = layerColumns[i + 1].querySelectorAll('.neuron');

        fromNeurons.forEach(fromNode => {
          const fromRect = fromNode.getBoundingClientRect();
          const x1 = fromRect.left + fromRect.width / 2 - canvasRect.left;
          const y1 = fromRect.top + fromRect.height / 2 - canvasRect.top;

          toNeurons.forEach(toNode => {
            const toRect = toNode.getBoundingClientRect();
            const x2 = toRect.left + toRect.width / 2 - canvasRect.left;
            const y2 = toRect.top + toRect.height / 2 - canvasRect.top;

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1); line.setAttribute('y1', y1);
            line.setAttribute('x2', x2); line.setAttribute('y2', y2);
            line.setAttribute('stroke', '#4B5563'); line.setAttribute('stroke-width', '1');
            svg.appendChild(line);
          });
        });
      }
      canvas.appendChild(svg);
    });
  }

  previewBtn.addEventListener('click', renderCanvas);

  // helper to read cookie (Django CSRF token)
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let i = 0; i < cookies.length; i++) {
        const cookie = cookies[i].trim();
        // Does this cookie string begin with the name we want?
        if (cookie.substring(0, name.length + 1) === (name + '=')) {
          cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  generateBtn.addEventListener('click', async ()=>{
    const spec = readSpec();
    const csrftoken = getCookie('csrftoken');
    try{
      const resp = await fetch('/api/generate-code/',{
        method:'POST',
        credentials: 'same-origin',
        headers:{
          'Content-Type':'application/json',
          'X-CSRFToken': csrftoken
        },
        body:JSON.stringify(spec)
      });
      if(!resp.ok){
        const text = await resp.text().catch(()=>resp.statusText);
        codeArea.value = 'Error: '+resp.status+' '+text;
        return;
      }
      const data = await resp.json();
      codeArea.value = data.code || '';
    }catch(e){ codeArea.value = 'Error: '+e.message }
  });

  // add an initial hidden layer control and render preview
  layersDiv.appendChild(createLayerControl(6));
  layersDiv.appendChild(createLayerControl(4));
  renderCanvas();
});

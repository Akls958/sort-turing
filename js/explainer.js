/* ============================================
   Explicador — panel de información lateral
   (Pseudocódigo + complejidad + cita de Turing)
   La visualización se maneja en js/algorithmViz/
   ============================================ */

(function () {
  const explanations = {
    bubble: {
      title: 'Ordenamiento por Burbuja',
      desc: 'Compara pares de elementos adyacentes e intercambia si están en el orden incorrecto. En cada pasada, el elemento más grande "burbujea" hacia el final. Intuitivo y útil para enseñar la mecánica básica.',
      pseudo:
`<span class="kw">para</span> i <span class="kw">desde</span> 0 <span class="kw">hasta</span> n-1:
  <span class="kw">para</span> j <span class="kw">desde</span> 0 <span class="kw">hasta</span> n-i-2:
    <span class="kw">si</span> a[j] <span class="fn">&gt;</span> a[j+1]:
      <span class="fn">intercambiar</span>(a[j], a[j+1])`,
      quote: 'Empieza por los vecinos: compara, intercambia y vuelve a intentarlo. Así se entiende la idea de ordenar paso a paso.',
      cx: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)' },
    },
    tree: {
      title: 'Ordenamiento por Árbol (Tree Sort)',
      desc: 'Construye un Árbol Binario de Búsqueda (BST) insertando cada elemento, y luego lo recorre en in-orden para obtener la secuencia ordenada. La visualización muestra el árbol creciendo y la línea ámbar que lo recorre.',
      pseudo:
`<span class="kw">función</span> <span class="fn">treeSort</span>(a):
  raiz = <span class="fn">insertar</span>(a[0])

  <span class="kw">para</span> i <span class="kw">desde</span> 1 <span class="kw">hasta</span> n-1:
    <span class="fn">insertarBST</span>(raiz, a[i])

  <span class="kw">retornar</span> <span class="fn">inOrden</span>(raiz)

<span class="kw">función</span> <span class="fn">insertarBST</span>(nodo, x):
  <span class="kw">si</span> x <span class="fn">&lt;</span> nodo.valor:
    <span class="kw">si</span> nodo.izq == <span class="num">null</span>: nodo.izq = x
    <span class="kw">si no</span>: <span class="fn">insertarBST</span>(nodo.izq, x)
  <span class="kw">si no</span>:
    <span class="kw">si</span> nodo.der == <span class="num">null</span>: nodo.der = x
    <span class="kw">si no</span>: <span class="fn">insertarBST</span>(nodo.der, x)`,
      quote: 'Cada valor busca su lugar en el árbol. Después, el recorrido in-orden los devuelve en orden.',
      cx: { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)', space: 'O(n)' },
    },
    tim: {
      title: 'Tim Sort',
      desc: 'Algoritmo híbrido derivado de Merge Sort e Insertion Sort. Divide el arreglo en runs (subsecuencias), ordena cada una con inserción, y luego las fusiona en un torneo. Estándar en Python, Java y .NET.',
      pseudo:
`<span class="kw">constante</span> RUN = <span class="num">32</span>

<span class="kw">//</span> 1. Ordenar cada run con insertion sort
<span class="kw">para</span> i <span class="kw">desde</span> 0 <span class="kw">hasta</span> n, paso RUN:
  <span class="fn">insertionSort</span>(a, i, <span class="fn">min</span>(i+RUN, n))

<span class="kw">//</span> 2. Fusionar runs de menor a mayor
<span class="kw">para</span> size <span class="kw">desde</span> RUN; size <span class="fn">&lt;</span> n; size *= 2:
  <span class="kw">para</span> izq <span class="kw">desde</span> 0; izq <span class="fn">&lt;</span> n; izq += 2*size:
    <span class="fn">merge</span>(a, izq,
            <span class="fn">min</span>(izq+size, n),
            <span class="fn">min</span>(izq+2*size-<span class="num">1</span>, n-<span class="num">1</span>))`,
      quote: 'No todo está desordenado. Tim Sort conserva los grupos útiles y solo trabaja donde hace falta.',
      cx: { best: 'O(n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)' },
    },
  };

  function render(algo) {
    const e = explanations[algo];
    if (!e) return;
    const card = document.getElementById('explainCard');
    if (!card) return;

    card.innerHTML = `
      <h3>${e.title}</h3>
      <p class="desc">${e.desc}</p>
      <h4>Pseudocódigo</h4>
      <pre class="pseudo">${e.pseudo}</pre>
      <h4>Complejidad</h4>
      <div class="complexity-grid">
        <div class="cx"><div class="cx-label">Mejor</div><div class="cx-value">${e.cx.best}</div></div>
        <div class="cx"><div class="cx-label">Promedio</div><div class="cx-value">${e.cx.avg}</div></div>
        <div class="cx"><div class="cx-label">Peor</div><div class="cx-value">${e.cx.worst}</div></div>
        <div class="cx"><div class="cx-label">Espacio</div><div class="cx-value">${e.cx.space}</div></div>
      </div>
      <div class="speech-bubble-mini">${e.quote}</div>
    `;
  }

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      render(tab.dataset.algo);
    });
  });

  document.addEventListener('DOMContentLoaded', () => render('bubble'));
})();

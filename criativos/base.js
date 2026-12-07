// Com #p1, #p2 ou #p3 na URL, a página mostra só aquele post (usado pelo exportar.sh).
const alvo = location.hash.slice(1);
if (alvo) {
  const post = document.getElementById(alvo);
  if (post) {
    document.body.classList.add("exportar");
    post.classList.add("alvo");
  }
}

# Criativos por nicho

Posts de exemplo que a Nexus mostra para clientes: 3 por nicho, 1080x1080, cada nicho com uma marca fictícia.
Esta pasta não faz parte do site (`site/`) e não vai para o Cloudflare Pages.

| Nicho | Marca fictícia | Arquivo | Fontes |
|---|---|---|---|
| Academia | Forja | `academia.html` | Big Shoulders Display + Chivo |
| Salão | Maison Lírio | `salao.html` | Gloock + Figtree |
| Barbearia | Corte Fino | `barbearia.html` | Alfa Slab One + Archivo |
| Fast food | Brasa Burger | `fastfood.html` | Anton + Bricolage Grotesque |
| Restaurante | Casa Ipê | `restaurante.html` | Literata + Red Hat Display |
| Dentistas | Odonto Clara | `dentistas.html` | Familjen Grotesk + Epilogue |

- `index.html`: galeria com todos os posts.
- `png/`: as imagens prontas para postar (`<nicho>-<1 a 3>.png`).
- `fotos/`: fotos de fundo usadas nos posts.
- O selo do canto é a logo da Nexus (`brand/logo/logotipo-colorido-claro.svg`) pintada de branco, sem fundo.

## Gerar os PNGs de novo

Depois de editar um HTML:

```sh
bash criativos/exportar.sh            # todos os nichos
bash criativos/exportar.sh barbearia  # só um
```

Usa o Chrome (ou o Edge) em modo headless. Abrir `academia.html#p2` no navegador mostra só o post 2.

## Fotos

Todas do [Unsplash](https://unsplash.com), gratuitas sob a [Unsplash License](https://unsplash.com/license) (uso comercial liberado, crédito não obrigatório).
Para anúncio de cliente real, troque pelas fotos do próprio cliente.

| Arquivo | Fotógrafo | Página |
|---|---|---|
| academia-1.jpg | Vitaly Gariev | https://unsplash.com/photos/6ESp0qoio_I |
| academia-2.jpg | CATHY PHAM | https://unsplash.com/photos/3jAN9InapQI |
| academia-3.jpg | Land O'Lakes, Inc. | https://unsplash.com/photos/IYLLF511aOY |
| salao-1.jpg | Enis Yavuz | https://unsplash.com/photos/Tzcj26-jHQI |
| salao-2.jpg | Rodrigo Rodrigues, WOLF ART | https://unsplash.com/photos/S08VfhoKhQI |
| salao-3.jpg | Enis Yavuz | https://unsplash.com/photos/EEo_VkcATgw |
| barbearia-1.jpg | Nate Johnston | https://unsplash.com/photos/tgPrIYnW3g4 |
| barbearia-2.jpg | Tá Focando | https://unsplash.com/photos/YDOc9F6HUFA |
| barbearia-3.jpg | Mr Shave | https://unsplash.com/photos/4k60yfGy7fU |
| fastfood-1.jpg | Josh Duke | https://unsplash.com/photos/UyC6nVmw9sA |
| fastfood-2.jpg | Junior REIS | https://unsplash.com/photos/WfnP_CFPybo |
| fastfood-3.jpg | Dan Gold | https://unsplash.com/photos/E6HjQaB7UEA |
| restaurante-1.jpg | Vitaly Gariev | https://unsplash.com/photos/pSXTAClJix8 |
| restaurante-2.jpg | Luisa Brimble | https://unsplash.com/photos/aFzg83dvnAI |
| restaurante-3.jpg | sayan Nath | https://unsplash.com/photos/wfZe7Jhx_eM |
| dentistas-1.jpg | Michael Dam | https://unsplash.com/photos/mEZ3PoFGs_k |
| dentistas-2.jpg | D Dental Office | https://unsplash.com/photos/BiknMFl7iOw |
| dentistas-3.jpg | Harold Hisona | https://unsplash.com/photos/Bg81yWKZlMg |

[← Voltar à página principal](README.pt.md)

# Vista de aquário

A vista de aquário em ação:

[![Assistir ao vídeo](https://img.youtube.com/vi/ZtYobmQZf9k/0.jpg)](https://www.youtube.com/watch?v=ZtYobmQZf9k)

Um segundo cartão, `custom:reef-aquarium-card`, mostra uma foto do seu aquário com os dispositivos e entidades, a água iluminada pelas suas lâmpadas e, se quiser, peixes e corais vivos. Precisa da [integração ReefTank](https://github.com/Elwinmage/ha-reeftank-component), que guarda os aquários e as suas imagens.

## A vista

<img src="../img/aquarium/view_tank.png" width="360"/> <img src="../img/aquarium/view_sump.png" width="360"/>

Não há zonas fixas como nas vistas dos dispositivos: coloque os seus dispositivos e entidades onde quiser na sua imagem.

- **Imagem**: a foto da vista, ou a água desenhada, tingida pelas suas lâmpadas a partir do nível `light`.
- **Dispositivos e entidades**: um toque num dispositivo abre a sua vista neste cartão; numa entidade, a sua ação habitual. Um dispositivo também pode ser contornado na imagem (retângulo, laço ou polígono) em vez de aparecer como miniatura.
- **Zonas clicáveis**: um toque numa zona clicável abre outra vista do aquário (a sump no móvel, por exemplo); o botão ← volta à anterior.

## Primeiros passos

1. Adicione um **Reef Aquarium Card** a um painel (`custom:reef-aquarium-card`).
2. No seu editor, crie um aquário (**Novo aquário**) e depois **Editar a cena**.
3. **Vistas**: envie uma foto do aquário, contorne a água, trace a linha da areia e as rochas.
4. **Dispositivos** e **Luz e corrente**: coloque os seus dispositivos e entidades na imagem, posicione as lâmpadas.
5. **Fauna**: adicione os seus peixes, invertebrados, corais e plantas, e guarde.

Da foto ao aquário vivo, cerca de dois minutos cada: contornar a água e as rochas, adicionar a fauna e os dispositivos, seguir as lâmpadas e, por fim, o aquário no House View. Um aquário de água doce:

<img src="../img/demo/aquarium-freshwater.webp" width="800" alt="Um aquário de água doce criado a partir de uma foto"/>

… e um recife de 2000 L:

<img src="../img/demo/aquarium-reef.webp" width="800" alt="Um recife de 2000 L criado a partir de uma foto"/>

A configuração do cartão só contém o id do aquário; tudo o resto é guardado pela integração:

```yaml
type: custom:reef-aquarium-card
aquarium: a1b2 # chosen in the card editor
render: static # optional: static, light or full; can only lower the aquarium's level
view: front # optional: the view to start on
adaptive_resolution: true # optional: lower the resolution of the fish and corals while the display cannot keep up
max_pixel_ratio: 0.75 # optional: cap of the resolution (pixels per screen pixel), e.g. on a wall tablet
show_fps: false # optional: frame rate, resolution and browser id in a corner
browsers: # optional: options per browser, by id or pattern with *; name a browser once with ?browser_id=<name> in the address
  "tablette-*": { render: light, max_pixel_ratio: 0.75 }
```

Com uma conta cloud ReefBeat, o aquário da cloud preenche dimensões, lâmpadas e atalhos de alimentação, e filtra os dispositivos Red Sea.

## O editor de cena

Uma janela em ecrã inteiro, aberta a partir do editor do cartão, com sete separadores:

### Aquário

<img src="../img/aquarium/editor_aquarium.png"/>

Nome, dimensões, o aquário da nuvem correspondente, luz com que as fotos foram tiradas, nível de renderização, escuridão da água à noite.

- **Volume de água líquido (L)**: Aquário e sump, sem rochas nem areia. Usado pela regulação da dosagem da ReefDose. → [Regulação da dosagem](reefdose.pt.md#regulação-da-dosagem)

### Vistas

<img src="../img/aquarium/editor_views.png"/>

As imagens; para cada água: contorno, linha da areia (frente e fundo), rochas e a sua profundidade, zonas clicáveis, fundo desenhado e as suas texturas.

- **Areia e rochas**: trace a linha de areia contra o vidro frontal (e contra a parede do fundo quando a imagem mostra a superfície da areia) e contorne as rochas com a sua profundidade: os peixes mantêm-se acima da areia, nadam atrás das rochas e os de fundo rastejam sobre ela.
- **Decoração desenhada**: quando a foto da água não é utilizável, a água pode ser desenhada (água, areia, texturas de rocha do catálogo), mantendo o resto da imagem.

### Dispositivos

<img src="../img/aquarium/editor_devices.png"/>

Os seus dispositivos e entidades por piso e divisão, arrastados para a imagem.

Marque **Ocultar a etiqueta** para mostrar apenas o valor e escolha a **Cor do texto**: a etiqueta mantém-se no editor.

### Luz e corrente

<img src="../img/aquarium/editor_lights.png"/>

As lâmpadas que iluminam cada água e a sua posição; as bombas que movem a água.

- **Pré-visualização da luz**: marque-a para experimentar uma temperatura de cor (de 9.000 a 23.000 K, a gama da ReefLED) e uma intensidade na imagem. Nada é enviado às lâmpadas.

### Fauna

<img src="../img/aquarium/editor_livestock.png"/>

Peixes, invertebrados, corais e plantas. Cada grupo abre-se por si — um de cada vez, as listas ficam longas — e dentro dele uma espécie mostra apenas a sua imagem e o seu nome até que a abra com um clique para a editar.

- **Invertebrados**: camarões, caranguejos, paguros, caracóis, ouriços, estrelas-do-mar... Cada espécie leva o suporte onde vive, indicado ao lado do nome: a areia, o vidro, a rocha, ou fixa de vez. Um camarão ou um caracol desloca-se sozinho; uma espécie **fixa** (tridacna, espirógrafo) é desenhada onde colocar o seu lugar, e ondula com a corrente quando o catálogo diz a sua flexibilidade. Um camarão-pistola escava: de vez em quando trabalha à entrada da sua toca e empurra uma nuvem de areia.
- **Comportamento**: cardumes, nadadores de águas abertas, peixes de fundo, peixes que vivem à volta de um refúgio, gobídeos a espreitar da toca; à noite os peixes escondem-se ou descansam, sob um véu que mantém o aquário legível.
- **Espécies**: peixes, invertebrados, corais e plantas vêm do [catálogo ReefTank](https://github.com/Elwinmage/reeftank-catalog), descarregado e mantido atualizado pela integração. O editor lista-os com uma miniatura; um nome fora do catálogo nada como um peixe genérico.

### Alimentação

<img src="../img/aquarium/editor_feeding.png"/>

As entidades que registam uma alimentação, e onde cai a comida.

- **Pontos de alimentação**: um dispositivo ou uma entidade do separador **Dispositivos** pode ser um ponto de alimentação, onde os peixes se juntam. Fazer isso com um alimentador acrescenta também a sua entidade de alimentação às fontes e liga o ponto a ela; cada fonte lista os seus pontos.

### Monitorização

<img src="../img/aquarium/editor_monitoring.png"/>

As entidades de pH, ORP, CO2 da divisão e testes de KH, o que indica uma calibração, os limites dos alarmes e o estado da monitorização.

Os alarmes comparam o aquário com o seu próprio histórico recente.

## Níveis de renderização

Cada aquário é mostrado num de três níveis; um cartão pode baixá-lo, por exemplo num tablet de parede lento:

| Nível                   | Mostra                           |
| ----------------------- | -------------------------------- |
| **Estático** (`static`) | imagem, dispositivos e entidades |
| **Luz** (`light`)       | mais a cor das lâmpadas          |
| **Completo** (`full`)   | mais peixes e corais             |

Uma foto da sala técnica com os dispositivos em direto é um aquário `static` perfeitamente válido.

## No House View

O [House View](https://github.com/Elwinmage/ha-house-view-component) desenha a sua habitação em 3D no painel. A vista de aquário ocupa nele o seu lugar, sobre o aquário: uma zona do tamanho do aquário mostra a vista em direto, com os peixes em movimento, e um toque abre-a numa janela. Nada a definir neste cartão: a zona é adicionada a partir do editor do House View (_Zonas tocáveis_ → _Adicionar um aquário_), que encontra os seus aquários sozinho.

<a href="https://www.youtube.com/watch?v=MyXz5AVbtJI"><img src="https://img.youtube.com/vi/MyXz5AVbtJI/0.jpg" alt="Demo House View" width="300"/></a>

O guia completo (editor de cena, entidades, serviços, catálogo) está no [README do ReefTank](https://github.com/Elwinmage/ha-reeftank-component/blob/main/doc/pt/README.pt.md).

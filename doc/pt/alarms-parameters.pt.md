[← Voltar à página principal](README.pt.md)

# Alarme comum e parâmetros da água

A Reef Card traz dois pequenos cartões. Não precisam de escolher um dispositivo.

## Alarme comum (`custom:reef-alarms-card`)

Um único indicador para todos os alarmes do recife: verde com **OK** enquanto está tudo bem, vermelho com o número de alarmes assim que um fica ativo. Um toque lista os alarmes em curso, com o seu dispositivo e desde quando; um toque num deles abre a sua entidade.

Um alarme é um sensor binário de uma integração do recife (redsea, aquamedic, reeftank, reef_maintenance) cuja classe indica um problema (problem, safety, moisture para uma fuga, battery para uma bateria fraca…) e que está ativo.

```yaml
type: custom:reef-alarms-card
title: Aquarium # optional
entities: # more alarms, from any integration
  - binary_sensor.sump_float
exclude: # alarms not to show
  - binary_sensor.reefdose_head_3_regulation_alarm
integrations: [redsea, reeftank] # optional, default: the reef integrations
device_classes: [problem, moisture] # optional
```

Numa [vista de aquário](aquarium.pt.md), o editor de cena adiciona-o com **+ Alarme comum** (separador Dispositivos): uma marca que pode colocar em qualquer ponto da imagem (requer o reeftank com a função `alarms`).

## Parâmetros da água (`custom:reef-parameters-card`)

Um gráfico por parâmetro seguido (KH, Ca, Mg, Fe…), traçado sobre as suas zonas verde (desejada), laranja (aceitável) e vermelha (perigo); o último valor toma a cor da sua zona.

Sem `parameters`, o cartão segue o que as integrações já guardam: primeiro os sensores de química da integração reeftank — a fonte de referência, onde é registado um teste introduzido à mão — e depois uma cabeça ReefDose em dosagem assistida para uma química que o reeftank não cobre. Em ambos os casos, o gráfico é traçado a partir dos resultados guardados pela integração, e o botão ✎ abre-os para adicionar um numa data passada, corrigi-lo ou eliminá-lo. Qualquer outra entidade (um teste registado por uma automação, um resultado ICP…) é traçada a partir do histórico.

### Seguir um só aquário

Com `aquarium`, o cartão segue apenas esse aquário: os sensores de química registados nele e as cabeças ReefDose nele colocadas, nunca os de outro. O editor visual lista os aquários e escreve o seu **id**, não o nome, pelo que mudar o nome de um aquário — ou de uma entidade — não altera nada. O título leva então o nome do aquário, salvo se `title` indicar outro.

`parameters` é então lido como **alterações** fundidas sobre a lista do aquário: uma fonte própria, um `name`, `ranges` ou `hide: true` para retirar uma química. Uma química testada pela primeira vez aparece sozinha, e a configuração só contém o que alterou.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX… # the id, written by the editor
parameters:
  - chemistry: temperature
    source: sensor.my_own_probe # read it from my probe
  - chemistry: fe
    hide: true # not in this card
```

Sem `aquarium`, a lista substitui os valores predefinidos, como sempre, e as químicas de todos os aquários ficam misturadas no mesmo cartão.

```yaml
type: custom:reef-parameters-card
title: Water tests # optional
days: 90 # window of the charts (default 90)
parameters:
  - parameter: kh
    entity: sensor.reefdose_head_1_last_test_result
  - parameter: fe
    entity: sensor.iron_tests
    name: Iron
    ranges: [0.002, 0.005, 0.02, 0.05] # acceptable low, desired low, desired high, acceptable high
```

`ranges` é opcional para `kh ca mg k no2 no3 po4 i fe salinity ph`, que têm zonas habituais; o atributo `ranges` da entidade prevalece quando existe.

### Barra ou indicador, cores, água

Estas opções aplicam-se a todo o cartão e estão todas no editor visual:

| Opção           | Valores                                           | Efeito                                                                                                                     |
| --------------- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `display_style` | `bar` (predefinição), `gauge`                     | Uma barra com um marcador, ou um mostrador com um ponteiro                                                                 |
| `columns`       | automático (predefinição), de `1` a `6`           | Mosaicos lado a lado, simplificados quando são estreitos; no telemóvel, os que couberem. Automático: dois, um no telemóvel |
| `water`         | automático (predefinição), `marine`, `freshwater` | Água para a qual são tomados os limites predefinidos. Automático: a água do aquário seguido; sem aquário, recife           |
| `stats`         | `true` (predefinição), `false`                    | Mínimo, média e máximo na janela, os extremos com a sua data                                                               |
| `graph_fill`    | `true` (predefinição), `false`                    | A área sob as curvas é sombreada com as cores das zonas                                                                    |
| `colors`        | cinco cores                                       | Cores das zonas: perigo baixo, aceitável baixo, desejado, aceitável alto, perigo alto. `null` mantém a cor do tema         |

Um parâmetro pode ter os seus próprios `ranges` e `colors`: no editor, cada cor fica entre os limites da sua zona, e ↺ repõe os valores predefinidos.

```yaml
type: custom:reef-parameters-card
display_style: gauge
water: freshwater
colors: ["#039be5", "#4fc3f7", null, null, null] # blue when too low
parameters:
  - chemistry: temperature
    source: sensor.seneye_temperature
    ranges: [27, 27.4, 28, 28.5]
  - chemistry: par
    source: sensor.seneye_par
```

A curva toma a cor da zona de cada um dos seus valores, e não a do último.

Em água doce, `temperature ph kh no2 no3 po4 o2` têm limites habituais próprios e `nh3 nh4` mantêm os seus; os outros são mostrados sem zonas até lhes dar `ranges`. Os limites predefinidos seguem a unidade do sensor (NH4 em ppb ou ppm, °C ou °F); os `ranges` que introduz estão nessa unidade.

`par`, `lux` e `kelvin` (luz) não têm limites habituais: dependem dos corais e da hora. Dê-lhes `ranges` para obter um indicador.

### Tamanhos (card-mod)

A altura do gráfico e da barra, e o tamanho do valor, alteram-se com [card-mod](https://github.com/thomasloven/lovelace-card-mod). Mantenha `ha-card` no início de cada regra: sem ele, prevalecem os estilos do cartão.

```yaml
type: custom:reef-parameters-card
card_mod:
  style: |
    ha-card .spark { height: 60px; } /* gráfico */
    ha-card .gauge { height: 18px; } /* barra */
    ha-card .value b { font-size: 34px; } /* valor */
```

### Ordem dos parâmetros

No editor visual, as químicas seguidas aparecem primeiro, pela ordem do cartão: arraste-as pela pega (ou use os botões ▲ ▼ quando o Home Assistant não carregou o seu componente de ordenação). Com um aquário, a ordem é escrita em `order`; as químicas que não cita vêm depois, pelo que uma química testada pela primeira vez aparece na mesma, no fim. Sem aquário, a ordem de `parameters` é a do cartão.

```yaml
type: custom:reef-parameters-card
aquarium: 01HX…
order: [ph, nh3, nh4, temperature]
```

O indicador nunca desce abaixo de zero quando todos os limites de uma química são positivos (uma concentração).

[← Voltar à página principal](README.pt.md)

# Monitores Seneye

O cartão desenha os monitores Seneye Reef, Home e Pond tal como são, com os ícones da frente ganhando vida: cada um assume a cor da sua medição, e uma pequena seta ao lado mostra a tendência medida pelo Seneye (subindo ↗, descendo ↘, estável ≈).

<!-- capture: seneye-rings -->
<img src="../img/seneye/rings.png" width="400"/>

## O que é necessário

| Integração                                                                  | Função                                                                                                                                               |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| [seneye](https://github.com/krisrice1990-alt/seneye) (HACS)                 | Lê os monitores a partir da nuvem Seneye (um dispositivo por aquário): medições, cartão, conexão, manutenção                                         |
| [ha-reeftank-component](https://github.com/Elwinmage/ha-reeftank-component) | Opcional: registra o NH3, o NH4 e o O2 do monitor como parâmetros da água do aquário onde ele está posicionado, ao lado dos seus testes (ver abaixo) |

A integração seneye é usada tal como está. Ela não dá chave de tradução às suas entidades: o cartão as encontra pelos nomes que a integração lhes dá (`sensor.<aquário>_ammonia_nh3`...) e, para uma entidade renomeada, pelo que ela diz de si mesma (classe do dispositivo, nome). `scripts/check_third_party.py` verifica esses nomes na integração a cada commit e toda semana.

O monitor é reconhecido pelo seu domínio (`seneye`); o seu modelo (`Seneye Reef`, `Seneye Home`, `Seneye Pond`) dá nome à vista.

## A vista

<!-- capture: seneye-zones -->
<img src="../img/seneye/seneye_zones.png" width="400"/>

### 1. Alimentação e nuvem

- **⏻**: verde enquanto o monitor está conectado, vermelho quando o Seneye o informa desconectado.
- **Wi-Fi**: verde enquanto as medições estão recentes, laranja (com um «!») quando a última tem mais de duas horas, vermelho e riscado quando desconectado.

### 2. Temperatura, NH3 e pH

Cada mostrador assume a cor da sua medição:

| Cor      | Significado                                                             |
| -------- | ----------------------------------------------------------------------- |
| Verde    | Dentro da faixa de referência do parâmetro                              |
| Laranja  | Fora da faixa, ainda na zona aceitável                                  |
| Vermelho | Além da zona aceitável (o mostrador pisca)                              |
| Cinza    | Sem valor: sem cartão, cartão expirado ou errado, fora da água, offline |

As faixas são as dos parâmetros da água do [catálogo ReefTech](https://github.com/Elwinmage/reeftech-catalog), as mesmas do [cartão de parâmetros](alarms-parameters.pt.md): um NH3 acima de 0,02 ppm está fora da faixa em qualquer água. As faixas de temperatura e pH são de recife, por isso um Seneye Home ou Pond usa para essas duas o alerta que o próprio Seneye envia com cada medição (vermelho quando há um). As suas próprias faixas podem ser definidas nas opções (ver abaixo).

A seta ao lado de um mostrador é a tendência que o Seneye calcula nas últimas medições. Tocar num mostrador abre o seu histórico.

### 3. Cartão

O anel esvazia à medida que o cartão envelhece (anel cheio: 30 dias): laranja nos últimos 7 dias, vermelho e piscando quando expira, ou quando o monitor lê um cartão errado.

### 4. Fora da água, manutenção

- **Fora da água**: o monitor fica azul e uma gota riscada pisca na frente.
- **Manutenção** (alertas suspensos em seneye.me): os mostradores esmaecem, com uma chave inglesa.

### 5. Ao lado do monitor

As medições que não têm lugar na frente, quando o modelo as tem (Reef): NH4 e O2 (com o ponto da sua faixa), PAR, lux, temperatura de cor e luz, cada uma com a sua tendência; e os dias restantes do cartão. O estado do monitor aparece como etiquetas ao lado do nome (desconectado, leituras desatualizadas, fora da água, cartão errado ou expirado, manutenção).

**Espectro de luz**: as proporções de vermelho, verde e azul, intituladas PAR ou Lux conforme o widget de seneye.me de onde vêm (um Home ou Pond tem apenas Lux). Estas três percentagens são tudo o que a Seneye fornece: nenhum comprimento de onda é medido. Não estão na sua API oficial: a integração lê-as no site seneye.me, no máximo a cada 30 minutos (a sua opção _Light spectrum_), e desaparecem do cartão quando não há um valor recente.

Com `spectrum_style: curve`, o espectro _bruto_: uma curva que passa pelos três valores. **São os dados brutos do sensor de 3 cores, tudo o que se pode ler em seneye.me**: não incluem a correção que a Seneye aplica aos seus próprios gráficos, pelo que a curva difere da de seneye.me. Só os três pontos são dados; a forma entre eles e os seus comprimentos de onda (465, 545 e 620 nm) são uma convenção do desenho. Se faltar uma cor, são mostradas as barras em vez dela.

## Opções

<!-- capture: seneye-gauges -->
<img src="../img/seneye/gauges.png" width="400"/>

| Opção            | Valores                                     | Efeito                                                                                                                                                                                                                    |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `display_style`  | `rings` (padrão), `gauges`                  | `rings`: o ícone num anel da sua cor, com o valor à sua esquerda. `gauges`: cada mostrador é um medidor da faixa, com o valor no centro e uma agulha onde ele está                                                        |
| `side_style`     | `list` (padrão), `gauges`                   | Aspeto das medições ao lado do monitor                                                                                                                                                                                    |
| `readings`       | lista de medições                           | As medições a mostrar, por ordem: as quatro primeiras que o monitor tem ficam nele, as outras ao lado; as omitidas ficam ocultas. Entre `temperature`, `nh3`, `ph`, `slide`, `nh4`, `o2`, `par`, `lux`, `kelvin`, `light` |
| `show_icons`     | sim (padrão), `false`                       | Os ícones e símbolos (termómetro, NH3, pH, cartão...), no monitor e ao lado. Sem eles, o anel contém o valor                                                                                                              |
| `show_units`     | sim (padrão), `false`                       | As unidades (°C, ppm, pH...), no monitor e ao lado                                                                                                                                                                        |
| `show_spectrum`  | sim (padrão), `false`                       | As proporções de vermelho, verde e azul da luz ao lado do monitor, quando a integração as tem                                                                                                                             |
| `spectrum_style` | `bars` (barras, padrão), `curve` (curva)    | Aspeto do espectro de luz                                                                                                                                                                                                 |
| `water`          | automático (padrão), `marine`, `freshwater` | Água para a qual são usadas as faixas predefinidas. Automático: a do aquário ReefTank onde o monitor está colocado, senão recife para um Seneye Reef; um Home ou Pond numa água desconhecida usa o alerta do Seneye       |
| `ranges`         | `{medição: [min, baixo, alto, max]}`        | As suas próprias faixas, para `temperature`, `ph`, `nh3`, `nh4`, `o2`, `par`, `lux` (min/max: zona aceitável, baixo/alto: faixa de referência)                                                                            |

`par` e `lux` não têm limites habituais: sem `ranges`, o seu medidor é um simples arco neutro. Dê-lhes 0 como mínimo, ou ficam vermelhos todas as noites.

O aspeto escolhe-se no editor do cartão (_Mostradores_). Em YAML:

```yaml
conf:
  Seneye Home:
    devices:
      <id do dispositivo>:
        display_style: gauges
        side_style: gauges
        readings: [temperature, nh3, ph, o2, nh4, par, slide]
        ranges:
          temperature: [22, 24, 27, 29]
          ph: [6.5, 6.8, 7.6, 8]
```

## Parâmetros da água (ReefTank)

Coloque o monitor numa vista do seu aquário (editor do aquário): o ReefTank liga então o NH3, o NH4 e o O2 aos parâmetros da água desse aquário. Cada parâmetro mostra o mais recente entre o seu último teste e a medição do monitor, assim o cartão de parâmetros, os alarmes e o histórico seguem o Seneye sem digitar testes. O seu pH pode ser dado à vigilância do aquário como sonda de pH.

## Simulador

O [reefbeat-devices-simulator](https://github.com/Elwinmage/reefbeat-devices-simulator#seneye-monitors-cloud) fornece uma conta Seneye com um monitor Reef e um Home, e consegue reproduzir um pico de amônia, um cartão expirado, uma desconexão ou um monitor fora da água.

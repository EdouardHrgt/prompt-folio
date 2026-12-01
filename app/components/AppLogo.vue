<script setup>
/**
 * Logo Promptailor en SVG inline : ses couleurs viennent des variables CSS
 * --logo-word, --logo-swoosh et --logo-dots (voir assets/css/main.css), donc il suit le thème.
 * Arc et points vectorisés à partir du logo d'origine ; le nom est un texte en attendant la charte graphique.
 */
defineProps({ title: { type: String, default: 'Promptailor' } })
const id = useId()
</script>

<template>
  <svg class="logo" viewBox="79 30 2009 589" role="img" :aria-labelledby="id" xmlns="http://www.w3.org/2000/svg">
    <title :id="id">{{ title }}</title>
    <g class="logo-dots">
      <ellipse cx="219.2" cy="314.7" rx="8.9" ry="6.8" transform="rotate(155.4 219.2 314.7)" />
      <ellipse cx="190.0" cy="335.1" rx="12.7" ry="9.2" transform="rotate(152.8 190.0 335.1)" />
      <ellipse cx="155.9" cy="362.6" rx="17.0" ry="11.7" transform="rotate(149.5 155.9 362.6)" />
      <ellipse cx="122.7" cy="401.6" rx="21.8" ry="14.3" transform="rotate(144.2 122.7 401.6)" />
      <ellipse cx="162.2" cy="416.0" rx="17.1" ry="12.0" transform="rotate(147.3 162.2 416.0)" />
      <ellipse cx="109.6" cy="452.6" rx="23.7" ry="16.6" transform="rotate(141.4 109.6 452.6)" />
      <ellipse cx="165.8" cy="465.5" rx="21.7" ry="15.6" transform="rotate(150.4 165.8 465.5)" />
      <ellipse cx="809.2" cy="452.9" rx="5.1" ry="3.9" transform="rotate(137.3 809.2 452.9)" />
      <ellipse cx="774.0" cy="472.7" rx="6.3" ry="4.8" transform="rotate(138.9 774.0 472.7)" />
      <ellipse cx="735.4" cy="489.6" rx="8.9" ry="6.2" transform="rotate(143.4 735.4 489.6)" />
      <ellipse cx="119.7" cy="505.6" rx="24.5" ry="18.7" transform="rotate(142.4 119.7 505.6)" />
      <ellipse cx="193.3" cy="506.2" rx="23.5" ry="17.0" transform="rotate(153.2 193.3 506.2)" />
      <ellipse cx="691.8" cy="508.0" rx="10.3" ry="7.3" transform="rotate(139.7 691.8 508.0)" />
      <ellipse cx="645.5" cy="524.1" rx="11.9" ry="8.6" transform="rotate(141.5 645.5 524.1)" />
      <ellipse cx="238.2" cy="539.0" rx="24.5" ry="17.7" transform="rotate(153.4 238.2 539.0)" />
      <ellipse cx="596.2" cy="538.3" rx="13.4" ry="10.0" transform="rotate(141.1 596.2 538.3)" />
      <ellipse cx="155.8" cy="555.3" rx="26.3" ry="21.0" transform="rotate(150.1 155.8 555.3)" />
      <ellipse cx="543.7" cy="551.5" rx="15.2" ry="11.3" transform="rotate(135.5 543.7 551.5)" />
      <ellipse cx="297.1" cy="575.6" rx="33.8" ry="22.8" transform="rotate(132.7 297.1 575.6)" />
      <ellipse cx="489.1" cy="563.0" rx="18.3" ry="13.4" transform="rotate(131.0 489.1 563.0)" />
      <ellipse cx="367.6" cy="576.8" rx="28.4" ry="19.6" transform="rotate(133.0 367.6 576.8)" />
      <ellipse cx="431.1" cy="573.2" rx="21.7" ry="15.4" transform="rotate(133.8 431.1 573.2)" />
      <ellipse cx="216.4" cy="588.9" rx="25.0" ry="18.5" transform="rotate(158.0 216.4 588.9)" />
    </g>
    <path class="logo-swoosh" fill-rule="evenodd" d="M 1727.5 36.6 C 1724.2 36.8, 1713.2 37.4, 1703 38 C 1630.3 42.2, 1547.4 55.1, 1471.5 74.1 C 1443.7 81.1, 1425.2 86.2, 1380 99.6 C 1281.9 128.7, 1151.6 184.1, 1072 230.5 C 1043.4 247.2, 1002.1 274.4, 1003.4 275.8 C 1003.6 276, 1007.6 274.2, 1012.2 271.7 C 1071.8 239.8, 1109.7 221.5, 1160.2 200.4 C 1239 167.5, 1328 138.7, 1406 120.9 C 1410.7 119.8, 1418.5 118, 1423.5 116.9 C 1461.7 108.2, 1516.7 99.7, 1559 95.9 C 1578.1 94.2, 1637.7 93.6, 1654.7 94.9 C 1701.9 98.5, 1742.4 109.3, 1769.6 125.6 C 1807.6 148.3, 1823.2 174.9, 1821.7 215 C 1821.4 223, 1820.8 230.3, 1820.5 231.2 C 1819.8 232.9, 1824.4 233, 1908.3 233 L 1996.9 233 1999 227.3 C 2006.8 206.4, 2010.1 189.4, 2010.7 166 C 2011.3 144.1, 2010.4 135.9, 2006.1 123.5 C 1989.3 74.5, 1930.9 46.9, 1826 38.5 C 1807.9 37, 1741.9 35.7, 1727.5 36.6" />
    <!-- Nom en texte (provisoire, en attendant la charte) : police des titres, espacé sur la largeur de l'ancien mot. -->
    <text class="logo-word" x="257" y="434" textLength="1816" lengthAdjust="spacing" font-size="212" font-weight="600">PROMPTAILOR</text>
  </svg>
</template>

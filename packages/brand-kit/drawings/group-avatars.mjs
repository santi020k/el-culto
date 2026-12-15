import { brow, devotoHead, grin, side, wink } from './devoto.mjs'
import { grip } from './limbs.mjs'

const spark = 'M0 -53C6 -18 13 -7 45 0C13 7 6 18 0 53C-6 18 -13 7 -45 0C-13 -7 -6 -18 0 -53Z'
const glint = (red, x, y, scale) =>
  `<path fill="${red}" transform="translate(${x} ${y}) scale(${scale})" d="${spark}"/>`
const sleeve = `M424 481Q480 500 532 522C478 560 488 613 453 655
  Q425 611 345 607Q341 600 318 581C279 585 205 654 236 734
  C155 738 99 669 183 594Q268 516 424 481Z
  M282 549Q363 495 424 545Q355 523 282 549Z
  M264 591Q180 618 202 690Q204 638 264 591Z
  M474 540Q412 557 373 597Q441 604 474 540Z`

const hand = `M310 606C356 633 390 616 418 646Q454 682 452 728
  C451 755 412 759 406 727Q398 679 368 666
  Q384 685 386 702C391 730 352 737 344 709Q338 688 318 681
  Q331 695 330 708C327 728 299 726 289 710Q278 694 249 689
  Q248 641 310 606Z`
const robe = `M193 744Q213 808 296 814H730Q778 815 797 849
  C736 834 676 873 591 905C467 950 412 894 295 897Q258 897 213 876
  Q262 865 278 847Q212 855 163 815Q189 788 193 744Z
  M321 839Q424 874 526 837Q437 907 321 839Z
  M565 884Q616 837 719 830Q646 845 565 884Z`
const screen = 'M537 580Q543 558 563 558H846Q872 558 864 584L796 752H471Z'
const glyph = `M609 601L538 655L582 710L608 689L581 657L628 623Z
  M670 595L609 717H645L706 595Z
  M737 601L709 622L737 652L691 686L709 709L785 654Z`
const keyboard = 'M224 766H792Q779 798 728 798H297Q245 798 224 766Z'

// Only the near hand is visible above the keyboard. The laptop hides the other one.
export const typing = (ink, red) => `<g fill="${ink}" fill-rule="evenodd">
  ${devotoHead(red, 'translate(13 -33) scale(1.04) rotate(10 500 520)', wink + side + brow + grin)}
  <path d="${sleeve}"/>
  <path d="${robe}"/>
  <path d="${hand}"/>
  <circle fill="${red}" cx="551" cy="519" r="20"/>
  <path fill="${red}" d="${screen}${glyph}"/>
  <path d="${keyboard}"/>
  <path fill="${red}" d="M272 750V740Q272 734 280 734H318Q325 734 325 740V750ZM337 750V741Q337 735 345 735H378Q386 735 386 741V750ZM397 751Q397 743 404 743H452Q459 743 459 751V756H397Z"/>
  ${glint(red, 819, 349, 1.17)}${glint(red, 764, 420, 0.56)}
</g>`

const driver = `M371 436Q473 417 505 449C547 459 533 487 548 499L520 579Q387 598 277 522Q291 453 371 436Z
  M452 490C427 490 415 525 340 513Q388 557 452 490Z
  M482 502Q459 535 414 556Q474 578 482 502Z
  M315 481Q302 513 294 519Q315 528 315 481Z`
const chassis = `M148 545Q242 512 318 553C392 598 518 612 649 555
  C776 550 899 595 896 677L884 713Q877 728 854 728L838 728
  A119 119 0 0 0 600 740H415A119 119 0 0 0 178 735
  Q103 726 105 677Q108 627 123 597L105 563Z
  M144 591Q229 535 331 596Q217 568 144 617Z
  M686 575Q764 576 806 612Q746 590 691 597Z
  M818 633C825 605 880 632 873 668Q869 684 853 678Q816 662 818 633Z
  M419 676Q533 675 607 641Q565 681 431 707Z`
const wheel = (x, cream, red) => `<g transform="translate(${x} 738)">
  <circle r="99"/>
  <circle r="55" fill="${cream}"/>
  <circle r="32" fill="${red}"/>
  </g>`
const windshield = 'M668 542L732 405C748 374 777 387 763 414L697 540ZM718 535L761 457Q768 508 802 549Z'
const lines = `M80 463L227 483Q243 488 227 493L81 498C45 500 49 458 80 463Z
  M122 412L221 430Q233 434 219 439H119C95 439 98 407 122 412Z`

export const convertible = (ink, red, cream) => `<g fill="${ink}" fill-rule="evenodd">
  ${devotoHead(red, 'translate(39 31) scale(.82) rotate(7 500 505)', wink + side + brow + grin)}
  <path d="${driver}"/>
  <circle fill="${red}" cx="460" cy="464" r="17"/>
  <path d="${windshield}"/>
  <path d="M489 574L529 489Q545 530 583 549Q577 572 546 572Z"/>
  <path d="M596 552Q670 512 629 433Q621 417 635 408C651 401 675 441 679 472Q682 514 642 541Z"/>
  ${grip(ink, 597, 488, 0.95, -20)}
  <path fill="${red}" d="${lines}"/>
  <path fill="${red}" d="${chassis}"/>
  <path d="M225 862Q543 843 791 863Q533 880 225 862Z"/>
  ${wheel(296, cream, red)}${wheel(719, cream, red)}
  ${glint(red, 780, 306, 1.09)}
</g>`

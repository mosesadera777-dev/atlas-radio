/**
 * Where there is land, sampled along every second parallel from 56° S to 82° N.
 *
 * One group per parallel. Each stretch of land takes four base-36 digits, two
 * for its western and two for its eastern end, counted in half degrees from
 * 180° W. Sampled from the 1:110m land outlines of Natural Earth, which are in
 * the public domain (naturalearthdata.com).
 */
export const LAND_FROM = -56;
export const LAND_STEP = 2;
export const LAND =
  "5y69 5u676m6r 5t68 5t6c 5u69j9jh 5y6djdjk 5w6ei3i9jjjo 5x6jjqju 5x6thti8jpjx 5z6thric 6071b1b8gegohihlhnie 6174b0bmggh4hdih 6178aybqgeii 627bawbtgcij " +
  "627baubtgbii 637gatbzcfcngbif 647qasbzcfcogcibj8ja 647saqbychcpgmi8 627taoc2cgcrgti4jvjx 5w7uanc8cjcsgxhnhvi3 5r7uapc9cocsh1h3h7hkhvhz " +
  "5q7xarc9hdhihkhlhwhy 5n80aqc8gogqgvgxi8ic 5l82aqc7g4gehohzi4i8 5i82apc6fwfzhpi7iaie 5i7wamc7fpfwgngpgrgthhi2 5i7jajcafmftg4ghgmgrhchhhmhq " +
  "5k77aicefjfsg2gj 5n77ajcjfhfofpfsg6gk 5p76aicnfdfhflfrgcgk 5p6u9fa3a9cqflfpgggjgxgz 5h5j5n6q9acsefejfhflgth1 595e5t60626j97cue8eefufygtgv " +
  "575d606293cfe7egfhfkfpg2gxgz 4x5d92cbcecpe5egfgg2gpgv 4l4p4s5293c6cecwe3eif9fcffg1gogs 4b545o5r6a6c94c5cbd5e2enf9fxgpgs " +
  "454n4z555p5v93c2c9d7e2esf6fwg4g6 454l5j5p92c2c6dbdvf1f4ga 3u3w424l95bzc4d6drgkgpgr 3r3t3x4m5g5k97bwc1csd7gn 3n3q3u4m5e5j9bbwbycpcvgq " +
  "3k3n3q51595h9hcpcsgs 3i5i9havb4bcbxgrh9hb 3f5o9malbzgph9hl 395sa0alc0gph1h7hkht 365r9i9zapawb6bcbhcqczglgyh6hqhu 345w9ia0ahakavaxb4b9bicrcygogrh4hshw " +
  "34649ia6anaub2bkbvbzcbcpcxh8hshv 34666c6f9xagakaqavblc6cncuhjhvi3 346g6l6o9ybpbvbyc4cqcyho 33363765666e6q729rhr 2w31326b6s6xa2hthwi0 " +
  "2w5i5m6w9g9l9qa3a8hyipis 2m2o2s5f5m6u9h9o9ua0aiasathmhphsioix 13172o555q6m9p9uagakaoatb6hminj0 191f2k4u5p6j9p9tanaxbdhtisj0 " +
  "0w1j1l1s244r5p65abb1bmilizj7 0s4u5o5z797naaazb7j2j4jr 1250575j5y6e747q8r93ajb5bajx 0kapbxca 06auc8cgclcs 0z223i4e4o4w5a5l5n686z8rb4bpdqe1e4iw " +
  "303c3e3z40464e4n505u6x8pcvd3dte1e9eheih5hric 333i4q4x6v8ud0d8etg6 3j3s4b4l6m8wdcdpfegchohw 585p5y8xarb1 4n5557626a90b0bjf5fj 4y6g6n717g8j";

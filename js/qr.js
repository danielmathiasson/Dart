/* DartPocket – liten QR-kod för TV-sidan. Bara det som behövs: version 4, felrättning M, högst 62 tecken ASCII. ES5. */
(function(root){
"use strict";
var N=33,EX=[],LG=[],i,x=1;for(i=0;i<255;i++){EX[i]=x;LG[x]=i;x<<=1;if(x&256)x^=285}
function mul(a,b){return a&&b?EX[(LG[a]+LG[b])%255]:0}
function ecc(d,n){var g=[1],r=[],i,j;for(i=0;i<n;i++){g.push(0);for(j=g.length-1;j>0;j--)g[j]^=mul(g[j-1],EX[i])}
 for(i=0;i<n;i++)r.push(0);for(i=0;i<d.length;i++){var f=d[i]^r.shift();r.push(0);for(j=0;j<n;j++)r[j]^=mul(g[j+1],f)}return r}
function words(s){var b=[],o=[],i,j;function put(v,n){for(var k=n-1;k>=0;k--)b.push(v>>k&1)}
 put(4,4);put(s.length,8);for(i=0;i<s.length;i++)put(s.charCodeAt(i)&255,8);put(0,Math.min(4,512-b.length));while(b.length%8)b.push(0);
 for(i=0;i<b.length;i+=8){var v=0;for(j=0;j<8;j++)v=v*2+b[i+j];o.push(v)}for(i=0;o.length<64;i++)o.push(i%2?17:236);
 var A=o.slice(0,32),B=o.slice(32),a=ecc(A,18),c=ecc(B,18),r=[];for(i=0;i<32;i++)r.push(A[i],B[i]);for(i=0;i<18;i++)r.push(a[i],c[i]);return r}
/* ger en matris av 0/1, eller null om texten är för lång */
function make(s){
 if(s.length>62)return null;var M=[],r,c,i;for(r=0;r<N;r++){M.push([]);for(c=0;c<N;c++)M[r].push(-1)}
 function find(y,x){for(var r=-1;r<8;r++)for(var c=-1;c<8;c++)if(y+r>=0&&y+r<N&&x+c>=0&&x+c<N){var m=Math.max(Math.abs(r-3),Math.abs(c-3));M[y+r][x+c]=m<2||m===3?1:0}}
 find(0,0);find(0,N-7);find(N-7,0);
 for(r=-2;r<3;r++)for(c=-2;c<3;c++)M[26+r][26+c]=Math.max(Math.abs(r),Math.abs(c))===1?0:1;
 for(i=8;i<N-8;i++)M[6][i]=M[i][6]=i%2?0:1;
 /* formatfältet: nivå M, mask 0 */
 var f=0,e=f<<10,k;for(k=14;k>=10;k--)if(e>>k&1)e^=1335<<(k-10);f=(f<<10|e)^21522;
 for(i=0;i<15;i++){var v=f>>i&1;if(i<6)M[i][8]=v;else if(i<8)M[i+1][8]=v;else M[N-15+i][8]=v;if(i<8)M[8][N-1-i]=v;else if(i<9)M[8][7]=v;else M[8][14-i]=v}
 M[N-8][8]=1;
 var W=words(s),p=0,up=true;
 for(c=N-1;c>0;c-=2){if(c===6)c--;for(i=0;i<N;i++){r=up?N-1-i:i;for(k=0;k<2;k++)if(M[r][c-k]<0){var bit=p<W.length*8?W[p>>3]>>(7-p%8)&1:0;p++;M[r][c-k]=bit^((r+c-k)%2?0:1)}}up=!up}
 return M}
function svg(s){var M=make(s),d="",r,c;if(!M)return "";for(r=0;r<N;r++)for(c=0;c<N;c++)if(M[r][c])d+="M"+(c+3)+" "+(r+3)+"h1v1h-1z";return '<svg viewBox="0 0 39 39" shape-rendering="crispEdges" aria-hidden="true"><rect width="39" height="39" rx="2" fill="#fff"/><path d="'+d+'" fill="#0E1512"/></svg>'}
var api={make:make,svg:svg};if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.DartQR=api;
})(typeof self!=="undefined"?self:this);

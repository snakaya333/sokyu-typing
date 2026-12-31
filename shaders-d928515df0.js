// すべてのGLSL。共通のsky()とhaze()を空・海・山・雲・機体で共有して、光と空気感をそろえる
const GL={};
GL.noise=`
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
vec3 h3(ivec3 p){return vec3(pcg(uvec3(p+ivec3(9))))/4294967295.;}
ivec3 md(ivec3 p,int n){return ((p%n)+n)%n;}
float pn(vec3 x,int per){ivec3 i=ivec3(floor(x));vec3 f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.);float r[8];
 for(int k=0;k<8;k++){ivec3 o=ivec3(k&1,(k>>1)&1,k>>2);r[k]=dot(h3(md(i+o,per))*2.-1.,f-vec3(o));}
 return mix(mix(mix(r[0],r[1],u.x),mix(r[2],r[3],u.x),u.y),mix(mix(r[4],r[5],u.x),mix(r[6],r[7],u.x),u.y),u.z);}
float wo(vec3 x,int per){ivec3 i=ivec3(floor(x));vec3 f=fract(x);float d=9.;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){ivec3 o=ivec3(a,b,c);vec3 v=vec3(o)+h3(md(i+o,per))-f;d=min(d,dot(v,v));}return 1.-clamp(sqrt(d),0.,1.);}
float fb(vec3 p,int per,int oct){float s=0.,a=.5;for(int i=0;i<oct;i++){s+=a*pn(p*float(per),per);per*=2;a*=.5;}return s;}
float wf(vec3 p,int per){return wo(p*float(per),per)*.625+wo(p*float(per*2),per*2)*.25+wo(p*float(per*4),per*4)*.125;}
`;
GL.quadV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`;

GL.genN3=GL.noise+`varying vec2 vUv;uniform float uZ;
void main(){vec3 p=vec3(vUv,uZ);float a=fb(p,4,4)*.9+.5,w=wf(p,4);float r=clamp((a-(1.-w)*.55)/(1.-(1.-w)*.55),0.,1.);r=mix(r,w,.35);gl_FragColor=vec4(r,wf(p,8),fb(p,8,3)*.8+.5,1.);}`;
GL.genN2=GL.noise+`varying vec2 vUv;
void main(){vec3 p=vec3(vUv,.37);gl_FragColor=vec4(fb(p,6,6)*.85+.5,wf(p,6),fb(p+vec3(.0,.0,.2),32,4)*.85+.5,fb(vec3(vUv,.7),5,3)*1.1+.5);}`;
GL.genWave=GL.noise+`varying vec2 vUv;
void main(){vec2 s=vec2(0);float h=0.;for(int i=0;i<56;i++){vec3 r=h3(ivec3(i,7,3)),q=h3(ivec3(i,17,5));float m=2.+58.*r.x*r.x,a=(r.y-.5)*2.6+.6;vec2 k=floor(m*vec2(cos(a),sin(a))+.5);float l=max(length(k),1.),A=1./pow(l,1.15),ph=6.28318*(dot(k,vUv)+q.x);h+=A*sin(ph);s+=A*k*cos(ph);}
 gl_FragColor=vec4(s*.045+.5,h*.12+.5,1.);}`;
// 地形：中央に海峡を空けた、継ぎ目なく繰り返す32km四方の高さマップ
GL.genTer=GL.noise+`varying vec2 vUv;uniform float uOpen;
void main(){vec2 u=vUv;vec2 q=u+.010*vec2(fb(vec3(u,.1),9,3),fb(vec3(u,.6),9,3))*2.;
 float c=abs(u.x-.5-.012*sin(u.y*18.8496)),w=mix(smoothstep(.030,.15,c),smoothstep(.16,.40,c)*.92,uOpen); // 外洋では両岸を遠ざけ、水平線に島影だけを残す
 float m=fb(vec3(q,.2),5,5)*1.5;float base=smoothstep(-.05,.42,m+w*.62-.30);
 float r=0.,a=.55,pr=1.;int per=9;for(int i=0;i<9;i++){float n=1.-abs(pn(vec3(q,.03*float(i))*float(per),per)*1.45);n=max(n,0.);n*=n;r+=n*a*pr;pr=clamp(n*1.5,0.,1.);a*=.48;per*=2;}
 float hi=smoothstep(.15,1.,base);
 float h=base*46.+hi*2250.*pow(clamp(r-.06,0.,2.),1.75);
 h=mix(-240.,h,smoothstep(0.,.16,base));
 gl_FragColor=vec4(h,base,r,1.);}`;
GL.genTerN=`varying vec2 vUv;uniform sampler2D uT;uniform float uTx;
void main(){vec4 t=texture2D(uT,vUv);float e=uTx,s=32768.*e*2.;
 float a=texture2D(uT,vUv-vec2(e,0)).r,b=texture2D(uT,vUv+vec2(e,0)).r,c=texture2D(uT,vUv-vec2(0,e)).r,d=texture2D(uT,vUv+vec2(0,e)).r;
 gl_FragColor=vec4(t.r,(a-b)/s,(c-d)/s,clamp((a+b+c+d)*.25-t.r,-30.,30.));}`;
GL.genSh=`varying vec2 vUv;uniform sampler2D uT;uniform vec3 uSun;
void main(){float h=max(texture2D(uT,vUv).r,0.)+6.,s=1.;vec2 d=uSun.xz/32768.;for(int i=1;i<90;i++){float t=22.*pow(float(i),1.42);float y=h+uSun.y*t;if(y>2700.)break;s=min(s,9.*(y-texture2D(uT,vUv+d*t).r)/t+.5);}
 gl_FragColor=vec4(vec3(clamp(s,0.,1.)),1.);}`;

GL.sky=`
precision highp sampler3D;
uniform vec3 uSun,uSunC,uZen,uHor,uHaze,uGlow,uAmb,uOff,uCam;uniform float uTime,uFogD,uNight,uCov,uCB,uCT,uHQ;uniform vec4 uLP[4];uniform vec3 uLC[4];
uniform sampler2D uN2,uWave,uTer,uShT;
float p5(float x){x=clamp(1.-x,0.,1.);return x*x*x*x*x;}
vec3 sky(vec3 d){float h=max(d.y,0.),s=clamp(dot(d,uSun),0.,1.);
 vec3 c=mix(uHor,uZen,1.-exp(-h*3.4));float s2=s*s,s4=s2*s2;
 c=mix(c,mix(uHaze,uGlow,s4*(.35+.5*step(uSun.y,.3))),exp(-h*(9.-4.*s4)));
 c+=uSunC*(s4*s2*.012+pow(s,40.)*.030+pow(s,420.)*.16);return c;}
vec3 haze(vec3 c,vec3 v){float d=length(v);vec3 n=v/d;float k=pow(d/uFogD,1.35);k*=mix(1.,.6,clamp(n.y*4.+uCam.y/4000.,0.,1.));vec3 f=sky(normalize(vec3(n.x,max(n.y,.015),n.z)));return mix(c,f,1.-exp(-k));}
// 爆発の閃光が周りを照らす（位置は描画座標）
vec3 blast(vec3 p,vec3 n,float wrap){vec3 c=vec3(0);for(int i=0;i<4;i++){float R=uLP[i].w;if(R<=0.)continue;vec3 l=uLP[i].xyz-p;float d2=dot(l,l);c+=uLC[i]*max(dot(n,l)*inversesqrt(d2+.01)*(1.-wrap)+wrap,0.)/(1.+d2/(R*R));}return c;}
float cover(vec2 w){float a=texture2D(uN2,w/32768.).a,b=texture2D(uN2,w/16384.+.37).r;return clamp((a*.62+b*.5-.56)*2.2+uCov,0.,1.);}
float cloudSh(vec3 w){vec2 q=w.xz+uSun.xz/max(uSun.y,.12)*(uCB+250.-w.y);return 1.-.72*smoothstep(.45,.85,cover(q)*(.55+.6*texture2D(uN2,q/4096.).g));}
`;
GL.ray=`uniform mat4 uIP,uCW;vec3 vray(vec2 uv){return normalize((uIP*vec4(uv*2.-1.,1.,1.)).xyz);}`;

GL.skyF=GL.sky+GL.ray+`varying vec2 vUv;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
void main(){vec3 d=mat3(uCW)*vray(vUv);vec3 c=sky(d);float s=dot(d,uSun);
 if(d.y>.0){float up=smoothstep(.02,.22,d.y);vec2 q=d.xz/(d.y+.09);vec2 w=q*.05+uOff.xz/262144.+uTime*.0006;
  float a=texture2D(uN2,w*vec2(1.,2.2)).r,b=texture2D(uN2,w*vec2(3.1,7.)+a*.12).r,e=texture2D(uN2,w*9.+b*.2).b;
  float ci=smoothstep(.46,.92,a*.62+b*.42+e*.13-.03)*up;
  vec3 cc=uSunC*(.10+.22*pow(max(s,0.),6.))+uAmb*.7;c=mix(c,cc,ci*.46*(1.-uNight*.7));}
 if(uNight>.5&&d.y>0.){vec3 g=floor(d*260.);float r=hs(g);vec3 f=fract(d*260.)-.5;float st=smoothstep(.996,1.,r)*smoothstep(.45,.0,length(f));c+=st*vec3(.8,.9,1.)*(1.2+.8*sin(uTime*3.+r*900.))*smoothstep(0.,.25,d.y)*1.6;
  vec3 au=vec3(0);for(int i=0;i<26;i++){float t=(.55+float(i)*.045);vec2 p=d.xz/(d.y+.16)*t;float n=texture2D(uN2,p*.055+vec2(uTime*.0022,0.)).r;float n2=texture2D(uN2,p*.17-vec2(0.,uTime*.004)).r;float v=pow(smoothstep(.13,.0,abs(n-.5+(n2-.5)*.26)),2.);float k=float(i)/26.;au+=v*mix(vec3(.05,1.,.45),vec3(.35,.15,1.),k)*exp(-k*2.6);}
  c+=au*.055*smoothstep(.03,.3,d.y);}
 float disk=smoothstep(uNight>.5?.99978:.99989,uNight>.5?.99984:.99996,s);
 c+=disk*(uNight>.5?vec3(5.,5.4,6.)*(.65+.5*texture2D(uN2,d.xy*14.).r):uSunC*18.);
 gl_FragColor=vec4(c,1.);}`;

GL.terV=`attribute vec4 position4;attribute vec2 iOff;uniform sampler2D uTerV;uniform vec3 uOff;varying vec3 vP;
void main(){vec2 p=iOff+position4.xy*2048.;vec2 u=vec2(p.x/32768.+.5,(p.y+uOff.z)/32768.);float h=textureLod(uTerV,u,0.).r-position4.z*160.;vP=vec3(p.x,h,p.y);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
GL.terF=GL.sky+`varying vec3 vP;
float hh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
vec3 pert(vec3 N,vec3 P,float h){vec3 sx=dFdx(P),sy=dFdy(P),a=cross(sy,N),b=cross(N,sx);float d=dot(sx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*N-g);}
// 岩肌の凹凸（m）：大きな割れ目、岩棚、細かな崩れ
vec2 rock(vec2 p){float a=texture2D(uN2,p/vec2(760.,1050.)).r,b=texture2D(uN2,(p+vec2(a*160.,0.))/vec2(1500.,2300.)+.3).b,c=texture2D(uN2,p/vec2(230.,620.)+.7).r;float cr=1.-abs(2.*c-1.);cr=pow(cr,7.);float h=62.*a+15.*b-13.*cr;if(uHQ>1.5){float e=texture2D(uN2,(p+vec2(b*40.,a*60.))/vec2(430.,610.)).b,f=texture2D(uN2,p/vec2(61.,190.)+.1).r;float c2=pow(1.-abs(2.*f-1.),6.);h+=4.2*e-2.6*c2;cr=max(cr,c2*.6);}if(uHQ>2.5)h+=.45*texture2D(uN2,p/13.).g;return vec2(h,cr);}
void main(){vec3 w=vec3(vP.x,vP.y,vP.z+uOff.z);if(w.y<-6.)discard;vec2 u=vec2(w.x/32768.+.5,w.z/32768.);vec4 t=texture2D(uTer,u);vec3 V=vP-uCam;float D=length(V);
 vec3 N0=normalize(vec3(t.g,1.,t.b)),N=N0;float sl=1.-N0.y;vec4 n1=texture2D(uN2,w.xz/1024.),n2=texture2D(uN2,w.xz/128.),n4=texture2D(uN2,w.xz/4096.);
 float cav=clamp(.5-t.a*.05,0.,1.),wx=smoothstep(.35,.65,abs(t.g)/(abs(t.g)+abs(t.b)+1e-4));
 vec2 rk;if(uHQ>1.5)rk=mix(rock(vec2(w.x,w.y*1.15)),rock(vec2(w.z+300.,w.y*1.15)),wx);else rk=rock(wx>.5?vec2(w.z+300.,w.y*1.15):vec2(w.x,w.y*1.15));
 float rm=smoothstep(.10,.26,sl+(n1.g-.5)*.18+smoothstep(700.,1250.,w.y)*.12);
 // 岩：地層の縞、割れ目の影、明るい角
 float st=texture2D(uN2,vec2(w.y/170.+n1.r*.7+n4.g*.8,.31)).b;
 vec3 rc=mix(vec3(.060,.054,.052),vec3(.150,.134,.120),clamp(st*.75+n1.g*.45-.12,0.,1.));rc=mix(rc,vec3(.13,.105,.085),smoothstep(.45,.75,n4.r)*.5);rc*=mix(1.,.34,rk.y)*(.62+.72*cav);
 // 草地と森
 float fo=smoothstep(.24,.13,sl+(n2.g-.5)*.08)*smoothstep(700.,430.,w.y+(n1.r-.5)*420.)*smoothstep(12.,26.,w.y)*smoothstep(.40,.52,n1.a*.45+n4.g*.35+n1.r*.25);
 vec3 gr=mix(vec3(.030,.052,.014),vec3(.088,.100,.034),clamp(n1.r*.9+n2.g*.4-.2,0.,1.));gr*=.65+.6*n2.g;
 vec2 tg=w.xz/9.5+n2.rb*.8,id=floor(tg);float hv=hh(id);vec2 tf=fract(tg)-.5-(vec2(hv,hh(id+7.3))-.5)*.45;float px=clamp(fwidth(tg.x)*1.4+fwidth(tg.y)*.6-.25,0.,1.);float dome=clamp(1.-dot(tf,tf)*(3.6+2.5*hv),0.,1.);
 vec3 fc=mix(vec3(.010,.026,.010),vec3(.030,.056,.016),hv);fc=mix(fc*(.18+1.15*dome),vec3(.0135,.0285,.0095)*(.75+.7*n2.g),px);
 vec3 c=mix(gr,fc,fo);float bh=mix(rk.x*rm,dome*7.*(1.-px),fo*(1.-rm))+n2.r*3.*(1.-rm);c=mix(c,rc,rm);
 float sand=smoothstep(16.,4.,w.y+n1.r*8.)*smoothstep(.2,.05,sl);c=mix(c,mix(vec3(.20,.165,.115),vec3(.46,.385,.27),smoothstep(1.,5.,w.y)),sand);
 N=pert(N,vP,bh*(1.-sand));
 float sn=smoothstep(980.,1330.,w.y+(n1.r-.5)*560.-sl*620.+(N.y-N0.y)*420.+(cav-.5)*180.);c=mix(c,vec3(.66,.72,.80),sn*(1.-.55*rk.y*rm));
 float sh=texture2D(uShT,u).r*cloudSh(w),nl=max(dot(N,uSun),0.);float ao=(.45+.55*cav)*mix(1.,.55,rk.y*rm);
 vec3 L=uSunC*nl*sh*(1.+.1*sn)+uAmb*(.50+.50*N.y)*ao+uHor*.13*max(dot(N,vec3(-uSun.x,.25,-uSun.z)),0.)*ao+blast(vP,N,.2);
 vec3 o=c*L;float sp=pow(max(dot(N,normalize(uSun-V/D)),0.),28.);o+=uSunC*sh*sp*(sn*.10+sand*smoothstep(5.,1.,w.y)*.25+rm*.015);
 if(uNight>.5){float fl=smoothstep(.10,.02,sl)*smoothstep(4.,14.,w.y)*smoothstep(210.,40.,w.y);float dn=smoothstep(.42,.62,n1.a*.5+texture2D(uN2,w.xz/8192.).r*.5);
  vec2 g=w.xz/26.;vec2 id2=floor(g);float rr=hh(id2);vec2 f=fract(g)-.5;float p2=clamp(fwidth(g.x)*2.2+fwidth(g.y)*.6-.3,0.,1.);float lt=mix(step(.62,rr)*smoothstep(.30,.05,length(f))*1.6,.9*smoothstep(.56,.74,texture2D(uN2,w.xz/210.,-1.).b)*smoothstep(.35,.6,n1.g),p2);float road=max(smoothstep(.06,.0,abs(fract(w.x/208.)-.5)),smoothstep(.06,.0,abs(fract(w.z/208.)-.5)))*(1.-p2*.6);
  o+=fl*dn*(lt*mix(vec3(1.,.55,.2),vec3(.8,.92,1.),step(.86,mix(rr,0.,p2)))*4.+road*vec3(1.,.5,.15)*1.3);}
 vec3 z=haze(o,V);float mist=exp(-max(w.y,0.)/110.)*smoothstep(1800.,9000.,D)*(.35+.4*n4.r);z=mix(z,sky(normalize(vec3(V.x,.02*D,V.z))),mist*.55);
 gl_FragColor=vec4(clamp(z,0.,60.),1.);}`;

GL.seaV=`varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
GL.seaF=GL.sky+`varying vec3 vP;uniform vec3 uDeep,uShal;uniform float uSeaZ,uRough;uniform int uVn;uniform vec4 uVs[5],uVd[5];
vec2 wv(vec2 p,float s,vec2 d,float a){float c=cos(a),n=sin(a);mat2 m=mat2(c,n,-n,c);return (texture2D(uWave,m*p/s+d*uTime/s).rg-.5)*m;}
void main(){vec3 V=vP-uCam;float D=length(V);vec3 v=V/D;vec2 w=vec2(vP.x,vP.z+uOff.z);
 float k=exp(-D/1500.);vec2 x=vec2(vP.x,vP.z+uSeaZ);vec2 s=wv(x,2310.,vec2(9.,5.),.3)*.45+wv(x,870.,vec2(-7.,8.),1.9)*.45+wv(x,331.,vec2(5.,7.),-.7)*.5+wv(x,97.,vec2(4.,3.),2.6)*(.2+.6*k)+wv(x,29.,vec2(-2.,2.5),1.1)*k*.6;if(uHQ>2.5)s+=wv(x,11.,vec2(1.2,-1.6),.5)*exp(-D/700.)*.55+wv(x,191.,vec2(-5.,3.),-1.4)*.28;float gu=texture2D(uN2,x/5300.).r;s*=.6+.9*gu;
 float far=clamp(D/9000.,0.,1.);s*=mix(.95,.42,far)*mix(1.,uRough,.75);
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=max(dot(N,-v),.02);float F=.02+.98*p5(nv);F*=mix(1.,.62,far);
 vec3 R=reflect(v,N);R.y=abs(R.y)+.02;R=normalize(R);
 float dep=texture2D(uTer,vec2(w.x/32768.+.5,w.y/32768.)).r;float sh=cloudSh(vec3(w.x,0.,w.y))*mix(1.,texture2D(uShT,vec2(w.x/32768.+.5,w.y/32768.)).r,.7);
 vec3 li=uSunC*max(uSun.y,.08)*sh+uAmb;
 float cr=texture2D(uWave,mat2(.8,.6,-.6,.8)*x/173.+vec2(uTime*.03)).b;
 vec3 bo=mix(uDeep,uShal,exp(min(dep,0.)/42.))*li*(1.+.5*smoothstep(.45,.8,cr)*k);
 vec3 rf=sky(R);if(uHQ>1.5){vec3 N2=normalize(vec3(-s.x*.30,1.,-s.y*.30)),r2=reflect(v,N2);r2.y=max(abs(r2.y),.012);float hit=0.,tt=0.;int K=uHQ>2.5?16:9;for(int i=1;i<=K;i++){tt=(uHQ>2.5?62.:120.)*pow(float(i),1.75);vec2 q=w+r2.xz*tt;float hy=textureLod(uTer,vec2(q.x/32768.+.5,q.y/32768.),2.5).r;if(hy>r2.y*tt+2.){hit=smoothstep(0.,55.,hy-r2.y*tt)*.82;vec4 q4=textureLod(uTer,vec2(q.x/32768.+.5,q.y/32768.),3.);float yy=r2.y*tt;vec3 nn=normalize(vec3(q4.g,1.,q4.b));vec3 al=mix(vec3(.022,.04,.016),vec3(.11,.098,.088),smoothstep(.08,.25,1.-nn.y));al=mix(al,vec3(.26,.29,.34),smoothstep(950.,1350.,yy));vec3 rs=rf;rf=al*(uSunC*max(dot(nn,uSun),0.)*texture2D(uShT,vec2(q.x/32768.+.5,q.y/32768.)).r+uAmb*.7);rf=mix(rs,haze(rf,vec3(r2.x*tt,yy,r2.z*tt)+V),hit);break;}}}
 // 艦艇：船体の映り込み、舷側と艦尾の白波、艦首から広がる引き波
 float fw=0.;for(int i=0;i<5;i++){if(i>=uVn)break;vec4 S=uVs[i],T=uVd[i];vec2 dp=vP.xz-S.xy,B=vec2(-S.z,-S.w),Q=vec2(-B.y,B.x);float al=-dot(dp,B),ac=dot(dp,Q),L=T.x;
  if(abs(al-L*2.)>L*7.||abs(ac)>L*2.2+1200.)continue;
  if(uHQ>.5){vec3 r3=normalize(reflect(v,normalize(vec3(-s.x*.22,1.,-s.y*.22))));float dn=dot(r3.xz,Q),tt=-ac/(abs(dn)<.02?.02*sign(dn+1e-4):dn);if(tt>0.){float a2=al-dot(r3.xz,B)*tt,y=max(r3.y,.004)*tt,q=a2/L;float hh=T.z*(1.+.35*smoothstep(-.6,-1.,q))+T.z*1.9*smoothstep(.34,.10,abs(q+.08));float m=smoothstep(1.02,.97,abs(q))*smoothstep(hh*1.06,hh*.86,y)*min(T.w,1.)*(1.-smoothstep(.08,.55,T.w-1.));rf=mix(rf,haze(vec3(.075,.085,.095)*(uSunC*.22+uAmb*1.1),V),m*.86);}}
  float n1=texture2D(uN2,vec2(ac/46.,al/90.-uTime*.32)).r,n2=texture2D(uN2,vec2(ac/15.,al/31.-uTime*.8)).g,nz=smoothstep(.30,.72,n1*.55+n2*.5);
  float hw=T.y*(1.-pow(clamp(-al/L,0.,1.),2.6)),od=abs(ac)-hw;float side=step(abs(al),L)*smoothstep(6.+5.*smoothstep(-1.,1.,al/L),0.,od)*(.12+.88*nz);
  float ab=al+L,vv=T.y*.2+ab*.17,th=5.+ab*.035;float bow=step(0.,ab)*smoothstep(th,0.,abs(abs(ac)-vv))*exp(-ab/(L*2.4))*(.35+.75*nz);
  float as=al-L,ws=T.y*.85+as*.045;float st=step(0.,as)*smoothstep(ws,ws*.45,abs(ac))*exp(-as/(L*4.))*(.25+.85*nz);fw=max(fw,max(side*.95,max(bow*.85,st*.85))*min(T.w,1.)*(1.-smoothstep(0.,.22,T.w-1.)));
  if(T.w>1.){float sk=T.w-1.,ev=smoothstep(.03,.18,sk)*(1.-smoothstep(.72,1.,sk));vec2 lp=vec2(ac,al);float n3=texture2D(uN2,lp/61.+uTime*.012).r,n4=texture2D(uN2,lp/17.-uTime*.03).g,rr=length(vec2(ac/(T.y*2.2+L*.22),al/(L*1.08)))+(n3-.5)*.7; // 沈む船のまわりの泡立ちと重油
   bo=mix(bo,vec3(.004,.005,.006),smoothstep(1.75,.7,rr)*ev*.8);float n5=texture2D(uN2,lp/6.3+uTime*.05).b;fw=max(fw,smoothstep(.95,.15,rr)*smoothstep(.50,.80,n3*.40+n4*.42+n5*.28)*ev*.72);}}
 vec3 c=mix(bo,rf,F);c+=blast(vec3(vP.x,0.,vP.z),N,.3)*.05;{vec3 H2;for(int i=0;i<4;i++){if(uLP[i].w<=0.)continue;vec3 l=normalize(uLP[i].xyz-vP);H2=normalize(l-v);float q=max(dot(N,H2),0.);c+=uLC[i]*pow(q,90.)*.35/(1.+pow(length(uLP[i].xyz-vP)/(uLP[i].w*5.),2.));}}
 vec3 H=normalize(uSun-v);float nh=max(dot(N,H),0.),a=mix(.10,.21,far),a2=a*a,q=nh*nh*(a2-1.)+1.;
 float sp=a2/(3.1416*q*q);float gl=mix(texture2D(uN2,w/64.+s).g*1.7,1.,smoothstep(500.,5000.,D));
 c+=uSunC*sp*gl*(.02+.98*p5(dot(H,-v)))*.9*sh*max(uSun.y+.12,0.);
 float fo=smoothstep(-26.,-1.,dep+7.*sin(dep*.45+uTime*1.1))*smoothstep(.35,.7,texture2D(uN2,w/256.+uTime*.004).g+.12);
 float wc=smoothstep(.70-.085*(uRough-1.),.86-.05*(uRough-1.),cr*.55+texture2D(uN2,w/512.).r*.52)*.7*(1.-far);wc*=mix(1.,smoothstep(.34,.66,texture2D(uN2,x/41.+s*.10).g*.6+texture2D(uN2,x/11.5).r*.45),clamp((uRough-1.)*1.4,0.,1.)*k);
 c=mix(c,vec3(.85)*li,clamp(max(fo*.85+wc,fw),0.,1.));
 gl_FragColor=vec4(haze(c,V),1.);}`;

GL.cloudF=GL.sky+GL.ray+`varying vec2 vUv;uniform sampler3D uN3;uniform sampler2D uDepth;uniform vec2 uNF;uniform int uSteps;uniform float uFrame;uniform vec3 uCAmb,uCBot;
float den(vec3 p,bool hi){float h=(p.y-uCB)/(uCT-uCB);if(h<0.||h>1.)return 0.;float cv=cover(p.xz);if(cv<.02)return 0.;
 float top=mix(.30,1.,smoothstep(.35,.95,cv));float g=smoothstep(0.,.10,h)*smoothstep(top,top*.45,h);
 vec3 q=p+vec3(uTime*6.,0.,0.);float n=texture(uN3,q/vec3(4096.,2900.,4096.)).r*.72+texture(uN3,q/1024.).r*.28;
 float d=(n*.62+cv*.62)*g-.50;if(d<=0.)return 0.;
 if(hi){vec3 e=texture(uN3,q/vec3(512.)).rgb;float f=texture(uN3,q/160.).g;d-=(e.g*.72+f*.28)*.17*(1.-clamp(d*2.2,0.,1.))+.0;}
 if(hi&&uHQ>2.5){float w3=texture(uN3,q/61.).g;d-=(1.-w3)*.045*(1.-clamp(d*3.,0.,1.));}return clamp(d*(uHQ>1.5?5.6:4.6),0.,1.);}
float hg(float c,float g){float g2=g*g;return (1.-g2)/pow(1.+g2-2.*g*c,1.5)*.0796;}
void main(){vec3 vr=vray(vUv);vec3 rd=mat3(uCW)*vr;vec3 ro=uCam+uOff;
 float dz=texelFetch(uDepth,clamp(ivec2(vUv*vec2(textureSize(uDepth,0))-.02),ivec2(0),textureSize(uDepth,0)-1),0).r;float zv=uNF.x*uNF.y/(uNF.y-dz*(uNF.y-uNF.x));float mx=dz>.999999?1e6:zv/-vr.z;
 float a=(uCB-ro.y)/rd.y,b=(uCT-ro.y)/rd.y;float t0=max(min(a,b),0.),t1=max(a,b);if(ro.y>uCB&&ro.y<uCT)t0=0.;
 t1=min(min(t1,mx),30000.);if(t1<=t0||(t1<0.)){gl_FragColor=vec4(0,0,0,1);return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFrame*5.588238,vec2(.06711056,.00583715))));
 float T=1.,dsum=0.,wsum=0.;vec3 C=vec3(0);float mu=dot(rd,uSun);float ph=mix(hg(mu,.78),hg(mu,-.2),.45)*3.4+.10;ph=ph/(1.+ph*.62);
 float span=t1-t0,pt=t0;float N=float(uSteps);
 for(int i=0;i<uSteps;i++){float x0=(float(i)+j)/N;float t=t0+span*pow(x0,1.55);float dt=span*1.55*pow(max(x0,.02),.55)/N;
  vec3 p=ro+rd*t;float d=den(p,true);
  if(d>.002){float h=(p.y-uCB)/(uCT-uCB);float ta=0.,sl=70.;vec3 q=p;for(int k=0;k<4;k++){q+=uSun*sl;ta+=den(q,false)*sl;sl*=1.7;}
   float bl=max(exp(-ta*.0105),.42*exp(-ta*.0024));float pw=1.-exp(-d*7.);
   vec3 L=uSunC*bl*ph*mix(1.,pw,.35)*2.6+mix(uCBot,uCAmb,smoothstep(0.,.8,h));if(uHQ>.5)L+=blast(p-uOff,vec3(0.,1.,0.),1.)*.16;
   float al=1.-exp(-d*.020*min(dt,420.));C+=T*al*L;dsum+=T*al*t;wsum+=T*al;T*=1.-al;if(T<.02){T=0.;break;}}}
 if(wsum>0.){float D=dsum/wsum;float k=1.-exp(-pow(D/(uFogD*1.05),1.35));vec3 f=sky(normalize(vec3(rd.x,max(rd.y,.015),rd.z)));C=mix(C,f*wsum,k);}
 gl_FragColor=vec4(C,T);}`;

GL.jetV=`attribute vec3 aCol,aMat;attribute float aAO;varying vec3 vP,vN,vC,vM,vO,vON,vAx,vAy,vAz;varying float vAO;uniform mat4 uShM;varying vec4 vS;
void main(){vO=position;vON=normal;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=m*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);vP=w.xyz;mat3 r=mat3(m);vN=r*normal;vAx=r[0];vAy=r[1];vAz=r[2];vAO=aAO;vC=aCol;vM=aMat;vS=uShM*w;gl_Position=projectionMatrix*viewMatrix*w;}`;
GL.jetF=GL.sky+`varying vec3 vP,vN,vC,vM,vO,vON,vAx,vAy,vAz;varying float vAO;varying vec4 vS;uniform float uPan,uHit,uUseS,uWin,uPow,uDec,uGlass,uShPx;uniform vec3 uPiv,uCut;uniform float uBrn;uniform sampler2D uDT,uDB,uDS;uniform sampler2D uShD;uniform samplerCube uEnv;uniform vec3 uSeaC;
float ln(float x,float w){float f=abs(fract(x)-.5);float a=fwidth(x);return smoothstep(w+a,w,.5-f)*clamp(w*2./a,0.,1.);}
float shd(float nl){if(uUseS<.5)return 1.;vec3 p=vS.xyz/vS.w*.5+.5;float s=0.,bi=mix(.0032,.0009,nl);if(uHQ>1.5){float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));for(int i=0;i<16;i++){float r=sqrt((float(i)+.5)/16.)*uShPx*3.2,t=a+float(i)*2.39996;s+=step(p.z-bi,texture2D(uShD,p.xy+vec2(cos(t),sin(t))*r).r);}return s/16.;}
 for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*uShPx;s+=step(p.z-bi*1.4,texture2D(uShD,p.xy+o).r);}return s/9.;}
// 塗装の図面：上面・下面・側面のどれを使うかを面の向きで選ぶ
vec4 dtex(vec3 b,int k,float bias){if(k==0)return texture2D(uDT,vec2(b.x/14.+.5,b.z/20.),bias);if(k==1)return texture2D(uDB,vec2(b.x/14.+.5,b.z/20.),bias);return texture2D(uDS,vec2(b.z/20.,(vON.x>0.?0.:.5)+(3.4-b.y)*.1),bias);}
void main(){float cd=99.; // 折れた船体：ギザギザの面で切り、弾け飛んだ砲塔の跡を抜く
 if(uCut.y!=0.){float jg=sin(vO.x*.55)*1.6+sin(vO.y*1.3+vO.x*.2)*1.2+(texture2D(uN2,vO.xy*.05).r-.5)*7.;cd=(vO.z-uCut.x-jg)*uCut.y;if(cd<0.||(uCut.z>.5&&abs(vO.z+78.)<15.&&vO.y>12.5))discard;}
 vec3 N=normalize(vN+vec3(0.,1e-5,0.));if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vP);vec3 o=vO/uPan;vec3 an=abs(vON);
 vec2 q=an.y>.5?o.xz:(an.x>.5?o.zy:o.xy);float ro=vM.x,me=vM.y;vec3 c=vC;float ao=vAO>1.5?vAO-2.:vAO;bool skin=uDec>.5&&vAO>1.5;
 vec4 g=texture2D(uN2,q*.11),g2=texture2D(uN2,vec2(q.x*.9,q.y*.06));float flake=0.;
 if(uGlass>.5){ao=1.;if(vAO<.19){c=vec3(.046,.053,.061);ro=.45;me=.1;}}
 if(skin){vec3 b=vO+uPiv;b.z+=9.9;int k=vON.y>.55?0:(vON.y<-.72?1:2);vec3 dc=dtex(b,k,0.).rgb;
  float gr=dtex(b,k,3.6).r;
  if(uHQ>1.5){const float e=.0045;vec3 e1=k==2?vec3(0.,e,0.):vec3(e,0.,0.);vec2 h0=vec2(dtex(b+e1,k,0.).r-dc.r,dtex(b+vec3(0.,0.,e),k,0.).r-dc.r);vec2 t0=vec2(dtex(b+e1*2.,k,0.).g-dc.g,dtex(b+vec3(0.,0.,2.*e),k,0.).g-dc.g);vec3 ax=normalize(k==2?vAy:vAx),az=normalize(vAz);float f=smoothstep(60.,14.,length(uCam-vP));vec2 d=(h0*.62-t0*.55)*f;
   vec4 mg=texture2D(uN2,q*3.1),m2=texture2D(uN2,q*.42);d+=(vec2(mg.r,mg.b)-.5)*.030*f+(vec2(m2.r,m2.g)-.5)*.022;N=normalize(N+ax*d.x+az*d.y);}
  float fl=texture2D(uN2,vec2(q.x*2.3,q.y*.13)+.4).r,mo=texture2D(uN2,q*.31+.2).r;
  c*=max(.02,.5+(dc.g-.5)*1.45)*1.56;c*=.87+.26*mo;c*=.94+.12*texture2D(uN2,q*5.3).b;                       // むら・粒状感
  c=mix(c,c*vec3(.62,.58,.54),smoothstep(.02,.30,gr)*.55);                                  // 継ぎ目ににじむ汚れ
  c=mix(c,c*vec3(.70,.67,.63),smoothstep(.56,.80,fl)*.55*(k==1?1.2:.7));                    // 気流に沿った筋
  float ht=smoothstep(12.7,13.6,b.z);c=mix(c,vec3(.034,.030,.027),ht*.55);                    // 排気の熱で変色した尾部
  c*=1.-.80*dc.r;ro=clamp(ro+(.5-dc.b)*.42+(mo-.5)*.16+gr*.25-ht*.05+(fl-.5)*.10,.26,.85);flake=1.;}
 else if(uDec<.5&&me<.85){float row=floor(q.y*.62);float pl=max(ln(q.y*.62,.006),ln(q.x*.85+fract(row*.37)*1.,.006));float rv=smoothstep(.10,.04,length(fract(q*vec2(6.,6.))-.5))*max(ln(q.y*.62,.06),ln(q.x*.85+fract(row*.37),.06));
 float pv=fract(sin(dot(vec2(row,floor(q.x*.85+fract(row*.37))),vec2(12.99,78.2)))*43758.5);c*=1.-.55*pl;c*=.93+.12*pv;c*=.86+.28*g.r;c*=1.-.25*smoothstep(.55,.8,g2.g)*(1.-an.y*.3);c*=1.-.25*rv;ro=clamp(ro+(g.g-.5)*.22+(pv-.5)*.08,.12,1.);}
 if(uDec>.5&&!skin&&uGlass<.5){vec3 b=vO+uPiv;b.z+=9.9;if(abs(b.x)<.62&&b.y>.55&&b.z>2.42&&b.z<5.5){c*=.42;ao*=.7;}}
 float emb=0.;if(uBrn>0.){float bn=texture2D(uN2,vec2(vO.z*.0034+vO.x*.002,vO.y*.0016)).r*.75+texture2D(uN2,vec2(vO.z*.021,vO.y*.005)+.3).g*.35,ht=exp(-cd/8.);if(uCut.z>.5)ht=max(ht,smoothstep(14.,5.,length(vO.xz-vec2(0.,-78.)))*step(9.,vO.y)*.8);
  float b=clamp(smoothstep(.98-uBrn*.95,1.62-uBrn*.95,bn+ht*.8),0.,.93);b*=mix(.30,1.,smoothstep(-2.5,0.,vO.y));c=mix(c,vec3(.011,.010,.009),b);ro=mix(ro,.88,b);me*=1.-b;
  if(!gl_FrontFacing&&uCut.y!=0.){c=vec3(.016)+.035*step(.84,fract(vO.y/2.7));ro=.9;me=0.;ht=max(ht,.35*exp(-cd/26.));}
  float fl=texture2D(uN2,vO.zy*.035+vec2(uTime*.05,-uTime*.21)).g;emb=ht*ht*smoothstep(.36,.80,fl)*uBrn;} // 焦げと、破口の奥の火
 float nl=max(dot(N,uSun),0.),nv=max(dot(N,V),.03);vec3 H=normalize(uSun+V);float nh=max(dot(N,H),0.),a=ro*ro,a2=a*a,dd=nh*nh*(a2-1.)+1.;
 vec3 f0=mix(vec3(.045),c,me);if(skin)f0=mix(vec3(.05),c*1.9,.45);vec3 F=f0+(1.-f0)*p5(dot(H,V));float vis=.25/mix(nl*nv,.5*(nl+nv),a+.05);
 float sh=shd(max(dot(normalize(vN),uSun),0.));vec3 Fe=f0+(max(vec3(1.-ro),f0)-f0)*p5(nv)*(skin?.75:1.);
 vec3 R=reflect(-V,N);vec3 en=R.y>0.?sky(R):mix(sky(vec3(R.x,.02,R.z)),uSeaC,smoothstep(0.,-.35,R.y));vec3 av=mix(uSeaC,mix(uAmb*1.3,uHor,.4),N.y*.5+.5);en=mix(en,av,ro*ro*.9);
 vec3 irr=mix(uSeaC*.9+uHaze*.12,uAmb*1.15+uHor*.12,N.y*.5+.5);
 if(uHQ>1.5){vec3 e2=textureLod(uEnv,R,sqrt(ro)*7.2-1.2).rgb;en=mix(en,min(e2,vec3(30.)),.85*(1.-.72*uNight));irr=mix(irr,min(textureLod(uEnv,N,6.4).rgb,vec3(9.))*1.05,.5*(1.-.8*uNight));}
 float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);
 vec3 L=c*(1.-me)*(uSunC*nl*sh+irr*ao*(.45+.55*ao));
 L+=uSunC*nl*sh*F*min(a2/(3.1416*dd*dd)*vis,24.);L+=en*Fe*so*(me>.85?1.:.85);
 if(flake>0.){float a3=.30,w=nh*nh*(a3-1.)+1.;L+=uSunC*nl*sh*vec3(.018,.0185,.0195)*min(a3/(3.1416*w*w)*vis,6.);} // 金属粉入り塗料の広い照り
 L+=c*vM.z*uPow+emb*vec3(5.2,1.35,.20);L+=blast(vP,N,.15)*(c*(1.-me*.6)+Fe*.25)*ao;
 if(uWin>.5){vec2 w=vec2(an.x>.5?vO.z:vO.x,vO.y);vec2 id=floor(w/vec2(3.4,4.2));float r=fract(sin(dot(id,vec2(41.3,289.1)))*43758.5);vec2 f=fract(w/vec2(3.4,4.2));L+=(1.-an.y)*step(.80,r)*step(.25,f.x)*step(f.x,.75)*step(.35,f.y)*step(f.y,.65)*vec3(1.,.72,.38)*3.2;}
 L+=uHit*vec3(3.,.7,.2);
 if(uGlass>.5&&vAO>=.19){vec3 sharp=uHQ>1.5?min(textureLod(uEnv,R,.6).rgb,vec3(7.))*(1.-.6*uNight):en;float fr=.045+.955*p5(nv);vec3 gl=sharp*(fr+.19)*vec3(1.,.74,.38)+min(uSunC*nl*sh*a2/(3.1416*dd*dd)*.08,vec3(24.));float al=clamp(.40+fr,0.,1.);gl_FragColor=vec4(clamp(vec3(.075,.040,.010)*(uAmb+uSunC*.12)+gl/max(al,.05)*.9,0.,60.),al);return;}
 gl_FragColor=vec4(clamp(haze(L,vP-uCam),0.,60.),1.);}`;

GL.fxV=`attribute vec4 iA,iB,iC,iD;varying vec2 vQ;varying vec4 vB,vCc;varying float vK,vZ;varying vec3 vP;varying vec2 vL;uniform vec3 uSun;
void main(){vec4 v=viewMatrix*vec4(iA.xyz,1.);vec2 q=position.xy;vQ=q;float s=iA.w;
 if(iD.w>3.5){vec3 e=(viewMatrix*vec4(iD.xyz,0.)).xyz;vec4 v2=v;v2.xyz-=e;vec2 d=v.xy/-v.z-v2.xy/-v2.z;float l=length(d);d=l>1e-5?d/l:vec2(1.,0.);vec2 n=vec2(-d.y,d.x);v=q.x>0.?v:v2;v.xy+=n*q.y*s+d*q.x*s;}
 else{float c=cos(iB.x),n=sin(iB.x);v.xy+=mat2(c,n,-n,c)*q*s;}
 vec3 sv=(viewMatrix*vec4(uSun,0.)).xyz;float c=cos(iB.x),n=sin(iB.x);vL=vec2(sv.x*c+sv.y*n,-sv.x*n+sv.y*c);
 vB=iB;vCc=iC;vK=iD.w;vZ=-v.z;vP=iA.xyz;gl_Position=projectionMatrix*v;}`;
GL.fxF=GL.sky+`varying vec2 vQ;varying vec4 vB,vCc;varying float vK,vZ;varying vec3 vP;varying vec2 vL;uniform sampler2D uDepth;uniform vec2 uRes,uNF;
void main(){float dz=texture2D(uDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-dz*(uNF.y-uNF.x));float r=length(vQ);float life=vB.y,sd=vB.w;
 if(vK<.5){if(r>1.)discard;float so=clamp((zv-vZ)/6.,0.,1.)*clamp((vZ-7.)/22.,0.,1.);
  vec2 u=vQ*.17+vec2(sd,sd*1.7);vec4 n=texture2D(uN2,u+life*.03);float m=texture2D(uN2,u*2.3-life*.05).g;float f=n.g*.6+m*.4;
  float de=smoothstep(1.,.15,r+(.55-f)*.95);de=smoothstep(life*.75,life*.75+.42,de);float al=de*vCc.a*so*smoothstep(1.,.65,life);if(al<.004)discard;
  vec3 N=normalize(vec3(vQ+(vec2(n.r,n.b)-.5)*1.1,.75));float nl=clamp(dot(N.xy,vL)*.75+.42+(f-.5)*.8,0.,1.);
  vec3 c=vCc.rgb*(uSunC*nl*.55+uAmb*1.05+(uHQ>.5?blast(vP,vec3(0.,1.,0.),1.)*.10:vec3(0.)));float ht=clamp(vB.z*(1.25-life*2.1)+(f-.5)*1.3*step(.01,vB.z),0.,1.5);
  vec3 fi=vec3(ht*1.5,ht*ht*.62,ht*ht*ht*.16)*vB.z*7.;c=mix(c,c*.25,clamp(ht,0.,1.))+fi;
  c=mix(c,haze(c,vP-uCam),step(vB.z,.01)*.7);gl_FragColor=vec4(c*al,al);return;}
 if(vZ>zv+30.)discard;float a=vCc.a*(1.-life);
 if(vK<1.5){float g=max(1.-r,0.);g=g*g*(.35+g*g*2.2);gl_FragColor=vec4(vCc.rgb*g*a,0.);return;}
 if(vK<2.5){float w=.10*(1.-life)+.012;float g=smoothstep(w,0.,abs(r-.86))+.22*smoothstep(.4,.86,r)*step(r,.86);gl_FragColor=vec4(vCc.rgb*g*a,0.);return;}
 if(vK<3.5){vec2 q=abs(vQ);float g=max(0.,1.-q.x)*exp(-q.y*70.)+max(0.,1.-q.y*3.)*exp(-q.x*120.)*.5;gl_FragColor=vec4(vCc.rgb*g*a,0.);return;}
 float e=max(1.-abs(vQ.y),0.);gl_FragColor=vec4(vCc.rgb*e*e*a*smoothstep(-1.,.6,vQ.x),0.);}`;
GL.abV=`varying vec2 vU;varying vec3 vN2,vV2;void main(){vU=uv;vec4 w=modelViewMatrix*vec4(position,1.);vN2=normalMatrix*normal;vV2=-w.xyz;gl_Position=projectionMatrix*w;}`;
GL.abF=`varying vec2 vU;varying vec3 vN2,vV2;uniform float uTime,uPow2;uniform vec3 uAbC;uniform sampler2D uDepth;uniform vec2 uRes,uNF;void main(){float z=vU.y;float dz=texture2D(uDepth,gl_FragCoord.xy/uRes).r;if(vV2.z>uNF.x*uNF.y/(uNF.y-dz*(uNF.y-uNF.x))+.05)discard;float e=abs(dot(normalize(vN2),normalize(vV2)));float d=.5+.5*cos(z*36.);float fl=.88+.12*sin(uTime*90.+z*30.);float i=(.05+pow(e,1.9))*pow(1.-z,1.8)*smoothstep(0.,.03,z)*(1.+1.6*d*d*(1.-z))*fl;vec3 c=mix(uAbC,vec3(1.,.42,.14),smoothstep(.05,.8,z))+vec3(.8)*exp(-z*14.);gl_FragColor=vec4(c*i*uPow2,1.);}`;
GL.ribV=`attribute float aA;varying float vA;void main(){vA=aA;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
GL.ribF=`varying float vA;uniform vec3 uRC;void main(){gl_FragColor=vec4(uRC*vA,vA);}`;

GL.compF=`varying vec2 vUv;uniform sampler2D tS,tC,tAO,uDepth;uniform vec2 uPx,uNF;uniform float uBl,uAO;
float lz(vec2 u){ivec2 z=textureSize(uDepth,0);float d=texelFetch(uDepth,clamp(ivec2(u*vec2(z)-.02),ivec2(0),z-1),0).r;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
// 低解像度の雲を、同じ奥行きの標本だけ集めて拡大する（機体の輪郭を荒らさない）
void main(){float z0=lz(vUv);ivec2 cs=textureSize(tC,0);vec2 cp=vUv*vec2(cs);ivec2 ci=ivec2(cp);vec4 c=vec4(0);float ws=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 t=clamp(ci+ivec2(i,j),ivec2(0),cs-1);vec2 ct=vec2(t)+.5;float z=lz(ct/vec2(cs)),rl=abs(z-z0)/min(z,z0);vec2 d=ct-cp;float w=exp(-dot(d,d)*uBl)*(exp(-min(rl,3.)*14.)+1e-5);c+=texelFetch(tC,t,0)*w;ws+=w;}c/=ws;
 vec3 s=texture2D(tS,vUv).rgb;if(uAO>.5){ivec2 as=textureSize(tAO,0);vec2 ap=vUv*vec2(as);ivec2 ai=ivec2(ap);float a=0.,b=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 t=clamp(ai+ivec2(i,j),ivec2(0),as-1);vec2 ct=vec2(t)+.5;float z=lz(ct/vec2(as)),rl=abs(z-z0)/min(z,z0);float w=exp(-min(rl,3.)*30.)+1e-4;a+=texelFetch(tAO,t,0).r*w;b+=w;}s*=a/b;}
 gl_FragColor=vec4(clamp(s*c.a+c.rgb,0.,60.),1.);}`;
// くぼみの影（SSAO）
GL.aoF=GL.ray+`varying vec2 vUv;uniform sampler2D uDepth;uniform vec2 uNF,uRes;uniform mat4 uPj;uniform float uFrame;
ivec2 px(vec2 u){return ivec2(clamp(u*uRes-.02,vec2(0.),uRes-1.));}
float lz(vec2 u){float d=texelFetch(uDepth,px(u),0).r;return uNF.x*uNF.y/(uNF.y-d*(uNF.y-uNF.x));}
vec3 vp(vec2 u){u=(vec2(px(u))+.5)/uRes;vec3 r=vray(u);return r*(lz(u)/-r.z);}
void main(){float z=lz(vUv);if(z>7000.){gl_FragColor=vec4(1);return;}vec2 e=1./uRes;vec3 p=vp(vUv),a=vp(vUv+vec2(e.x,0))-p,a2=p-vp(vUv-vec2(e.x,0)),b=vp(vUv+vec2(0,e.y))-p,b2=p-vp(vUv-vec2(0,e.y));if(abs(a2.z)<abs(a.z))a=a2;if(abs(b2.z)<abs(b.z))b=b2;vec3 n=normalize(cross(a,b));
 float R=clamp(z*.045,.9,70.),o=0.;R*=1.;float ph=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
 for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,an=ph+float(i)*2.39996;vec3 d=vec3(cos(an)*sqrt(1.-f*f),sin(an)*sqrt(1.-f*f),f);vec3 h=abs(n.z)<.9?vec3(0,0,1):vec3(1,0,0),t=normalize(cross(h,n)),bt=cross(n,t);vec3 q=p+n*(R*.05+z*.001)+(t*d.x+bt*d.y+n*d.z)*R*(.15+.85*f*f);vec4 c=uPj*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;float zz=lz(u);float df=-q.z-zz;o+=step(R*.03+z*.0015,df)*smoothstep(1.,.2,df/R*.6);}
 float ao=1.-o/14.;gl_FragColor=vec4(vec3(mix(pow(ao,1.5),1.,smoothstep(4000.,7000.,z))),1.);}`;
// 仕上げ後のギザギザ除去
GL.fxaaF=`varying vec2 vUv;uniform sampler2D tS;uniform vec2 uPx;float l(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec3 m=texture2D(tS,vUv).rgb;float M=l(m),a=l(texture2D(tS,vUv+vec2(-1,-1)*uPx).rgb),b=l(texture2D(tS,vUv+vec2(1,-1)*uPx).rgb),c=l(texture2D(tS,vUv+vec2(-1,1)*uPx).rgb),d=l(texture2D(tS,vUv+vec2(1,1)*uPx).rgb);float mn=min(M,min(min(a,b),min(c,d))),mx=max(M,max(max(a,b),max(c,d)));
 if(mx-mn<max(.035,mx*.10)){gl_FragColor=vec4(m,1.);return;}vec2 q=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03125,.0078),i=1./(min(abs(q.x),abs(q.y))+k);q=clamp(q*i,-8.,8.)*uPx;
 vec3 A=.5*(texture2D(tS,vUv+q*(1./3.-.5)).rgb+texture2D(tS,vUv+q*(2./3.-.5)).rgb),B=A*.5+.25*(texture2D(tS,vUv-q*.5).rgb+texture2D(tS,vUv+q*.5).rgb);float L=l(B);gl_FragColor=vec4(L<mn||L>mx?A:B,1.);}`;
// 立体の爆発：球の中を進みながら、渦巻く炎と煙を積み重ねる
GL.volV=`uniform vec3 uC;uniform float uR;varying vec3 vP;void main(){vec4 v=viewMatrix*vec4(uC,1.);float k=length(v.xyz);v.xy+=position.xy*uR*1.32*max(1.,k/max(k-uR*1.2,k*.35));vP=(inverse(viewMatrix)*v).xyz;gl_Position=projectionMatrix*v;}`;
GL.volF=GL.sky+`uniform mat4 uCW;uniform sampler3D uN3;uniform sampler2D uDepth;uniform vec2 uRes,uNF;uniform vec3 uC,uTn;uniform float uR,uA,uSd;varying vec3 vP;
float dn(vec3 p,out float n2){float r=length(p*vec3(1.,1.08,1.));vec3 q=p*(.42-.10*uA)+uSd;q.y-=uA*.16;float n=texture(uN3,q*.62).r;n2=texture(uN3,q*1.65+n*.16).g;float n3=uHQ>2.5?texture(uN3,q*4.3-n2*.1).g:.6;float rad=mix(.30,1.,1.-exp(-uA*7.));
 float d=rad*(.50+.72*n)-r-(1.-n2)*.26-(1.-n3)*.10;d=smoothstep(0.,.20,d);return d*smoothstep(uA*1.25-.42,uA*1.25-.05,n*.55+n2*.55);}
void main(){vec3 ro=uCam,rd=normalize(vP-uCam),oc=(ro-uC)/uR;float b=dot(oc,rd),c=dot(oc,oc)-1.35;float h=b*b-c;if(h<0.)discard;h=sqrt(h);float dz=texture2D(uDepth,gl_FragCoord.xy/uRes).r;float zv=uNF.x*uNF.y/(uNF.y-dz*(uNF.y-uNF.x))/dot(rd,-uCW[2].xyz)/uR;float a=max(-b-h,6./uR),e=min(-b+h,zv);if(e<=a)discard;
 int K=uHQ>2.5?40:22;float dt=(e-a)/float(K),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));float T=1.;vec3 C=vec3(0);
 for(int i=0;i<K;i++){vec3 p=oc+rd*(a+(float(i)+j)*dt);float n2,m;float d=dn(p,n2);if(d<.01)continue;float r=length(p);
  float ht=clamp(1.42-uA*3.3+(n2-.52)*1.9-r*.42,0.,1.35);vec3 em=vec3(ht*1.5,ht*ht*.60,ht*ht*ht*.17)*(.35+ht*.65)*6.2*uTn;
  float s=dn(p+uSun*.16,m)+(uHQ>2.5?dn(p+uSun*.38,m):0.);float lt=exp(-s*1.7);vec3 al=mix(vec3(.17,.155,.145),vec3(.028,.025,.025),smoothstep(.2,.75,n2*.6+ht*.4));
  vec3 L=al*(uSunC*lt*.62+uAmb*(.8+.4*p.y)+uTn*vec3(3.,1.1,.3)*max(0.,1.-uA*3.)*(1.-r*.7));float k=1.-exp(-d*dt*11.);C+=T*k*(L+em);T*=1.-k;if(T<.02)break;}
 float al=1.-T;gl_FragColor=vec4(haze(C/max(al,.001),vP-uCam)*al,al);}`;

GL.downF=`varying vec2 vUv;uniform sampler2D tS;uniform vec2 uPx;uniform float uTh;
vec3 s(vec2 o){vec3 c=texture2D(tS,vUv+o*uPx).rgb;if(!(c.r+c.g+c.b<1e5))c=vec3(0);c=clamp(c,0.,60.);if(uTh>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uTh,uTh*2.4,l);c/=1.+l*.06;}return c;}
void main(){gl_FragColor=vec4(s(vec2(0))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125+(s(vec2(1.6,0.))+s(vec2(-1.6,0.))+s(vec2(0.,1.6))+s(vec2(0.,-1.6)))*.0625,1.);}`;
GL.upF=`varying vec2 vUv;uniform sampler2D tS,tB;uniform vec2 uPx;uniform float uMix;
void main(){vec3 c=vec3(0);for(int i=0;i<9;i++){int a=i%3,b=i/3;c+=texture2D(tS,vUv+vec2(float(a)-1.,float(b)-1.)*uPx).rgb*(a==1?2.:1.)*(b==1?2.:1.);}gl_FragColor=vec4(texture2D(tB,vUv).rgb+c/16.*uMix,1.);}`;
GL.finF=`varying vec2 vUv;uniform sampler2D tS,tB;uniform vec3 uSS,uTint;uniform float uExp,uAsp,uAb,uTime,uSat,uRed,uFl,uCin;uniform vec4 uSk[4];uniform vec4 uHeat;uniform float uHtR;uniform sampler2D uN2;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=vUv;if(uHtR>0.){vec2 as=vec2(uAsp,1.),pa=(u-uHeat.xy)*as,ba=(uHeat.zw-uHeat.xy)*as;float t=clamp(dot(pa,ba)/max(dot(ba,ba),1e-6),0.,1.),d=length(pa-ba*t),w=uHtR*(.7+1.9*t);float k=smoothstep(w,0.,d)*smoothstep(.02,.4,t)*(1.-t*.6);vec2 n=texture2D(uN2,pa*3.2/uHtR*.005-vec2(uTime*.35,uTime*.9)*ba/max(length(ba),1e-3)).rb-.5;u+=n*k*uHtR*.06/as;}for(int i=0;i<4;i++){vec4 k=uSk[i];if(k.w<=0.)continue;vec2 d=(u-k.xy)*vec2(uAsp,1.);float r=length(d);float w=smoothstep(.07,.0,abs(r-k.z));u-=normalize(d+1e-5)*w*k.w/vec2(uAsp,1.);}
 vec2 ce=u-.5;float ab=uAb+dot(ce,ce)*.0025;vec3 c=vec3(texture2D(tS,u+ce*ab).r,texture2D(tS,u).g,texture2D(tS,u-ce*ab).b);
 if(!(c.r+c.g+c.b<1e5))c=texture2D(tB,u).rgb*.5; vec3 b=texture2D(tB,u).rgb;c+=b*.10;
 if(uSS.z>0.){vec2 d=(uSS.xy-u)/20.;vec2 p=u+d*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 g=vec3(0);float w=1.;for(int i=0;i<18;i++){p+=d;g+=min(texture2D(tB,clamp(p,0.,1.)).rgb,vec3(6.))*w;w*=.93;}c+=g*.0036*uSS.z;
  vec3 sv=min(texture2D(tB,clamp(uSS.xy,0.,1.)).rgb,vec3(9.));float v=dot(sv,vec3(.33))*uSS.z*step(abs(uSS.x-.5),.5)*step(abs(uSS.y-.5),.5);vec2 ax=uSS.xy-.5;
  for(int i=0;i<5;i++){float f=float(i);vec2 q=.5-ax*(.35+f*.42-step(3.,f)*1.9);float r=length((u-q)*vec2(uAsp,1.));float R=.035+.03*mod(f*2.3,2.);c+=v*.0045*smoothstep(R,R*.86,r)*mix(vec3(.5,.8,1.),vec3(1.,.55,.3),mod(f,2.))*(.5+r/R);}
  float st=exp(-abs(u.y-uSS.y)*150.)*exp(-abs(u.x-uSS.x)*3.2);c+=st*v*.028*uTint;}
 c*=uExp;c=aces(c);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),.22);
 vec2 q=(vUv-.5)*vec2(min(uAsp,1.4),1.);c*=1.-.42*smoothstep(.35,.95,length(q));
 c=mix(c,vec3(.75,.03,.0),uRed*smoothstep(.2,.8,length(q))*.75);c=mix(c,vec3(1.),uFl);
 c*=step(uCin,vUv.y)*step(vUv.y,1.-uCin);
 c+=(fract(sin(dot(gl_FragCoord.xy+uTime,vec2(12.9898,78.233)))*43758.5453)-.5)*.018;gl_FragColor=vec4(c,1.);}`;

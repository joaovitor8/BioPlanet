export const VERTICE = `#version 300 es
void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`

export const FRAGMENTO = `#version 300 es
precision highp float;
uniform vec2 res,c;uniform vec3 s;uniform float R,l0,p0,bio,br,fa,fl,luz,ano,nuv,sol,hi,lt;uniform sampler2D T,L,B,H,N,E;out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float eh(ivec2 q){q.x=(q.x+4096)%4096;q.y=clamp(q.y,0,2047);return abs(texelFetch(B,q,0).r*15.-bio)<.4?1.:0.;}
void main(){
  vec2 f=gl_FragCoord.xy,p=(f-c)/R;float d=length(p);
  vec3 col=vec3(.008,.018,.031);
  vec2 g=floor(f/(res.y/17.));float k=h(g+5.);
  vec2 e=(g+.15+.7*vec2(h(g+31.),h(g+77.)))*(res.y/17.);
  col+=smoothstep(max(1.,res.y*.0013)*(.5+k),0.,length(f-e))*mix(vec3(.75,.86,1.),vec3(1.,.9,.76),h(g+9.))*k*k*k;
  /* ar: faixa fina e azul no dia, laranja no amanhecer, brilho esverdeado muito leve na noite */
  float borda=smoothstep(1.,1.-1.6/R,d),m=dot(normalize(vec3(p,.0001)),s),cl=smoothstep(-.24,.46,m);
  float alt=max(d-1.,0.)*R,a=R*.0038+res.y*.0027;
  vec3 azul=vec3(.30,.58,1.),tom=mix(vec3(1.,.50,.22),azul,smoothstep(-.02,.46,m));
  col+=(1.-borda)*(cl*(exp(-alt/a)*mix(tom,vec3(1.),.38)*1.15+exp(-alt/(a*3.4))*tom*.40+exp(-alt/(a*13.))*vec3(.10,.25,.58)*.30)
      +(1.-cl)*(exp(-pow((alt-a*2.5)/(a*.7),2.))*vec3(.05,.12,.08)+exp(-alt/(a*1.6))*vec3(.05,.13,.20)));
  if(d<1.){
    vec3 n=vec3(p,sqrt(1.-d*d));
    float y1=cos(p0)*n.y+sin(p0)*n.z,z1=-sin(p0)*n.y+cos(p0)*n.z;
    vec2 uv=vec2((l0+atan(n.x,z1))/6.2831853+.5,.5-asin(clamp(y1,-1.,1.))/3.14159265);
    float lod=log2(4096./(6.2832*R))-log2(max(n.z,.12))*.55,l4=max(0.,lod);
    vec3 t=textureLod(T,uv,max(0.,lod+lt)).rgb;
    vec2 u2=uv*vec2(1.,.5);u2.y=clamp(u2.y,.001,.499);
    float a1=textureLod(L,u2,l4).r*fa,a2=textureLod(L,u2+vec2(0.,.5),l4).r*fl,junto=hi*fa*fl;
    float I=mix(max(a1,a2),textureLod(H,uv,max(0.,lod+1.)).r*1.12,junto),pto=smoothstep(-.9,-1.7,lod);
    if(pto>0.){ /* de perto, cada quadrado do dado vira um ponto redondo, fora do centro para não formar grade */
      vec2 w=uv*vec2(4096.,2048.),b=floor(w);float s1=0.,s2=0.;
      for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){
        vec2 q=b+vec2(i,j),z=(q+.5)/vec2(4096.,4096.),e=w-q-.15-.7*vec2(h(q+3.),h(q+41.));float g=exp(-dot(e,e)*(2.8+7.*h(q+7.)))*(.75+.5*h(q+23.));
        s1=max(s1,g*textureLod(L,z,0.).r);s2=max(s2,g*textureLod(L,z+vec2(0.,.5),0.).r);
      }
      a1=mix(a1,s1*fa,pto);a2=mix(a2,s2*fl,pto);I=mix(I,max(a1,a2)*1.5,pto);
    }
    float halo=mix(max(textureLod(L,u2,l4+3.).r*fa,textureLod(L,u2+vec2(0.,.5),l4+3.).r*fl),textureLod(H,uv,l4+4.).r*1.12,junto);
    float quando=textureLod(E,uv,l4+.7).r+(h(floor(uv*vec2(8192.,4096.)))-.5)*.16;
    float ac=smoothstep(ano-.24,ano+.05,quando);
    float terra=smoothstep(-.02,.05,max(t.r,t.g)-t.b*.86),q=dot(n,s),dd=smoothstep(-.10,.34,q);
    vec3 cor=mix(vec3(1.,.62,.24),vec3(.42,.92,.66),smoothstep(.40,.62,a2/(a1+a2+.004)));
    I=max(I-.1,0.)/.9;
    vec3 lz=ac*(cor*pow(I,mix(1.9,1.5,hi))*1.5+vec3(1.,.93,.8)*pow(I,5.)*.8+cor*pow(halo,1.7)*.42);
    vec3 noite=mix(vec3(.005,.014,.026),vec3(.011,.023,.031)+t*.075,terra);
    vec3 agua=mix(t,vec3(.025,.085,.15)+t*.35,.62),dia=mix(agua,pow(t,vec3(.9))*1.08,terra);
    dia*=(.10+1.12*max(q,0.))*mix(vec3(1.,.60,.38),vec3(1.),smoothstep(.0,.34,q));
    dia+=pow(max(dot(reflect(-s,n),vec3(0.,0.,1.)),0.),22.)*(1.-terra)*vec3(1.,.9,.75)*.30;
    float nv=textureLod(N,uv,l4).r*nuv,sb=textureLod(N,uv-vec2(s.x,-s.y)*.0022,l4+.6).r*nuv;
    vec3 ch=mix(noite+nv*vec3(.018,.028,.040),mix(dia*(1.-.45*sb),vec3(.96,.98,1.)*(.07+1.0*max(q,0.))*mix(vec3(1.,.66,.46),vec3(1.),smoothstep(.0,.3,q)),nv),dd)+lz*(1.-dd*.92)*(1.-.45*nv);
    if(br>.01){
      vec2 w=uv*vec2(4096.,2048.)-.5;w.x=mod(w.x,4096.);ivec2 i=ivec2(floor(w));w=fract(w);
      float b=mix(mix(eh(i),eh(i+ivec2(1,0)),w.x),mix(eh(i+ivec2(0,1)),eh(i+ivec2(1,1)),w.x),w.y);
      ch=mix(ch,mix(ch*.42,ch*.6+vec3(.36,.86,.60)*.46,b),br);
    }
    float fr=pow(1.-n.z,3.4);
    ch=ch*(1.-fr*.5)+mix(tom,vec3(1.),.12)*fr*cl*.85+vec3(.03,.08,.12)*fr*(1.-cl);
    col=mix(col,ch,borda);
  }
  if(sol>.01){ /* o sol nascendo atrás do horizonte */
    float q=length(p-normalize(s.xy)*1.003)*R/res.y;
    col+=sol*mix(1.,exp((d-1.)*R/(res.y*.045))*.55,step(d,1.))*(exp(-q/.009)*vec3(1.9,1.7,1.45)+exp(-q/.045)*vec3(1.,.70,.42)*.55+exp(-q/.24)*vec3(.55,.46,.42)*.20);
  }
  o=vec4(col*luz+(h(f)-.5)/170.,1.);
}`

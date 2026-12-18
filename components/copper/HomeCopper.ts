export function createCopper(canvas: HTMLCanvasElement, glass: HTMLImageElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'default'
  });
  if (!gl || !glass.naturalWidth) return null;

  function program(vert: string, frag: string) {
    const p = gl.createProgram();
    for (const [type, source] of [
        [gl.VERTEX_SHADER, vert],
        [gl.FRAGMENT_SHADER, frag]
      ] as const) {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      gl.attachShader(p, s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw Error(gl.getAttachedShaders(p).map(shader => gl.getShaderInfoLog(shader)).join(' ') + gl.getProgramInfoLog(p))
    }
    const info: { p: WebGLProgram } & Record<string, WebGLUniformLocation> = {
      p
    };
    for (const name of ['time', 'progress', 'pass', 'energy', 'segments', 'gaze', 'light', 'glass']) info[name] = gl.getUniformLocation(p, name);
    return info;
  }
  const metal = program(`#version 300 es
precision highp float;
uniform float time,progress;
uniform vec2 gaze;
uniform int segments,pass;
out vec3 coord;
out vec3 surface;
out vec3 lightdata;
out vec3 extras;
const float TAU=6.283185307;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float hash(float a){return fract(154.371*fract(97.919*fract(a*.1031)+a*.0711));}
void main(){
  float id=float(gl_InstanceID),t=time;
  bool silk=pass==0;
  float u=float(silk?gl_VertexID/2:gl_VertexID)/float(segments);
  float side=float(gl_VertexID%2);
  float v=silk?((id+side)/32.-1.):(hash(id+7.)*2.-1.);
  float seed=hash(id*33.+45.),r=hash(id*14.+8.),q=hash(id*21.+14.);
  float group=floor(id/22.);
  float layer=silk?0.:2.*hash(group+64.)-1.;
  float fly=silk?0.:(seed-.5)*.25+.74*layer+(r-.5)*.13;
  float phase=TAU*u;
  float k=progress;
  // Both sides of the cut open at slightly different times. All fibres keep their own path.
  float first=smoothstep(.08,.92,k+min(1.,4.*min(k,abs(1.-k)))*(.168*fly+.025*sin(phase)+.054*v*cos(phase*.5)));
  float second=smoothstep(1.07,1.93,k+min(1.,4.*min(abs(2.-k),abs(1.-k)))*(-.109*fly+.11*(u-.5)-.054*v));
  float wave=first*(1.-second);
  float a=phase+1.57079632679;
  float ca=cos(a),sa=sin(a);
  float tw=.5*a-1.985-.23*t+.32*sin(2.*a-.60*t+1.8);
  float fan=sin(3.*a-.76*t);
  float width=.355+.02*sin(2.*a-.61*t+.7);
  float strand=v*width;
  float lift=silk?0.:(.007+.038*pow(seed,5.))*cos(a*.5+TAU*r);
  float bend=.107*(1.-v*v)*sin(1.5*a-.42*t-2.77)+lift;
  vec2 fold=turn(tw)*vec2(strand,bend);
  float radius=.77+.018*fan+fold.x;
  vec3 ring=vec3(radius*ca,radius*sa,fold.y+.028*cos(2.*a-.87*t));
  ring.yz=turn(-.916+.055*sin(.33*t)+gaze.y*.09)*ring.yz;
  ring.xz=turn(.04*sin(.47*t)+gaze.x*.14)*ring.xz;
  ring.xy=turn(.695+.045*sin(.38*t))*ring.xy;
  ring*=.946;ring.x+=.017;
  // Strands loosen into broad sheets, divided into independently travelling smaller bundles.
  float x=(u-.5)*3.02;
  float h=3.35*x-.85*t;
  float s=1.9*x-.62*t+fly*2.2;
  float wind=.295*x+.179*sin(h+.66*fly)+.026*sin(1.7*h+1.3*fly);
  float flutter=.063*sin(x*6.3-.96*t+fly*3.2+v*1.7);
  vec3 stream=vec3(x+.072*v*cos(h+v)-.05*fly,wind+.192*sin(s*1.49+v*.93)+.214*fly+.102*v+flutter,.36*cos(s+v)+.12*fly);
  stream.xz=turn(.10*gaze.x)*stream.xz;
  // Orbits take up the loose ends, with depth and a precessing orbital axis inside the glass.
  float lane=fly*1.96+v*.71;
  float phi=(u-.5)*(5.9+.55*fly)+.18*sin(t*.39+lane);
  float rad=.407+.072*v+.053*sin(lane*2.-.49*t+phi*2.)-.057*fly;
  vec3 core=vec3(rad*sin(phi),.132*sin(2.*phi+lane+.54*t)+.082*v,rad*cos(phi));
  core.yz=turn(.22+.52*sin(t*.43+1.26*lane)+.17*v)*core.yz;
  core.xy=turn(.23+lane*.95+.37*sin(t*.53+lane*2.))*core.xy;
  core.xz=turn(.38*t+.65*lane)*core.xz;
  core.xy+=vec2(-.013,.023);
  vec3 p=mix(mix(ring,stream,first),core,second);
  p.y+=.165*sin(first*3.14159)*sin(phase+fly*2.)+.15*sin(second*3.14159)*cos(phase+fly);
  p.x+=.17*sin(second*3.14159)*sin(phase+fly);
  p.xy+=gaze*.012;
  surface=p;
  coord=vec3(u,v,fly);
  lightdata=vec3(first,second,wave);
  extras=vec3(seed,r,q);
  gl_Position=vec4(p.xy/1.26,-p.z*.63,1.);
}`, `#version 300 es
precision highp float;
uniform float time,progress,energy;
uniform highp int pass;
in vec3 coord;
in vec3 surface;
in vec3 lightdata;
in vec3 extras;
out vec4 color;
const float TAU=6.283185307;
float gauss(float x){return exp(-x*x);}
float hash(float x){return fract(539.129*fract(x*.1031)*fract(x*.3465+.7));}
float noise(float p){
  float i=floor(p),f=fract(p);
  return mix(hash(i),hash(i+1.),f*f*(3.-2.*f));
}
vec3 hot(float x){
  return 1.-exp(-vec3(1.,.348,.142)*x-vec3(0.,.042,.029)*x*x);
}
void main(){
  float t=time,u=coord.x,v=coord.y,fly=coord.z;
  float a=TAU*u+1.57079633;
  float unfold=lightdata.x,box=lightdata.y,wave=lightdata.z;
  float radius=length(surface.xy);
  float edge=1.-smoothstep(.87,1.24,-surface.x);
  edge*=1.-smoothstep(1.06,1.24,surface.x);
  edge*=1.-smoothstep(1.045-.27*wave,1.22-.18*wave,abs(surface.y));
  float loose=smoothstep(.004,.095,progress);
  float cut=1.-loose*(1.-smoothstep(.0,pass==0?.18:.055+.15*extras.y,min(u,1.-u)));
  float front=smoothstep(-.57,.49,surface.z);
  float shade=.49+.64*front;
  if(pass==0){
    // The copper sheet is a twisted 3D surface. A comb of finer grooves catches moving reflections.
    vec3 n=normalize(cross(dFdx(surface),dFdy(surface)));
    float comb=abs(v*40.+1.35*sin(1.5*a-t*.83+4.*v*v));
    vec3 reflected=reflect(vec3(0.,0.,-1.),n);
    float along=a-t*.48;
    float band=sin(3.*along+.64*sin(a*2.-t*.34)+v*1.4*cos(.5*a+.5*t));
    float steel=1.5*gauss(7.*band)+.72*gauss(3.*band);
    float lobe=1.9*gauss((reflected.x-.41*sin(.39*t)-.21)*3.5)
              +2.25*gauss((reflected.y+.62)*5.7)+.95*gauss((reflected.y-.52)*4.);
    float rim=pow(1.-abs(n.z),3.);
    float center=sin(2.*along+.75*sin(a+.3*t)+v*cos(1.5*a-.64*t)*1.6);
    float pulse=.91*gauss(4.5*center)+.52*gauss(2.*center);
    float w=v*51.+1.65*sin(1.5*a-t*.7+2.*v*v)+.4*sin(2.5*a-t+5.*v*v);
    float strand=abs(w);
    float crisp=1.-smoothstep(.28,1.4,fwidth(w));
    float grain=mix(.48,noise(strand),crisp);
    float groove=mix(.32,pow(.5+.5*cos(TAU*w),3.),crisp);
    float weave=.036+.47*grain+.82*groove+.34*noise(comb*.21)+.59*pow(noise(comb*.53),3.);
    float power=(.066+.064*(1.-v*v)+pow(lobe,3.)*.128+rim*3.4+pulse*.35+steel*.43)*shade;
    power*=.36+.52*smoothstep(.26,.88,radius)+.29*front;
    power+=.85*gauss(122.*(abs(v)-.992));
    float fire=pow(noise(comb*1.38),11.)*crisp;
    vec3 metal=hot(power*weave+fire*3.6*power)*vec3(.944,.94,.96);
    float opacity=1.-smoothstep(.055,.459,progress+.029*v*sin(a*.5));
    color=vec4(metal,edge*cut*opacity);
  }else{
    float seed=extras.x,r=extras.y,q=extras.z;
    float offset=fly*3.2+t*.39;
    float p=a*2.-1.34*t+offset+.58*sin(3.*a+fly*3.5+t*.82)+v*1.2;
    float line=gauss(3.*sin(p*.5))+.23*gauss(5.*cos(p*1.5+v));
    float flick=gauss(8.*sin(a-.76*t+TAU*q+v*.65))*(.13+.87*seed);
    float streak=gauss(32.*sin(a-.93*t+TAU*r));
    float strength=.115+.60*pow(r,2.)+.6*pow(q,7.);
    float k=(.069+.69*line+1.17*flick+.97*streak)*strength*shade;
    k*=mix(.032,1.20,smoothstep(.071,.525,progress))*(1.-.29*box);
    float gloss=pow(q,10.)*pow(.5+.5*cos(4.*a-.9*t+TAU*r),3.);
    k+=(1.-unfold)*gloss*.82*front;
    vec3 hair=vec3(1.,.282+.20*r,.084+.113*r)*k;
    hair+=vec3(.52,.49,.42)*max(0.,k-.34);
    color=vec4(hair*edge*cut*energy,1.);
  }
}`);
  const finish = program(`#version 300 es
 out vec2 uv;
 void main(){uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}`, `#version 300 es
precision highp float;
uniform sampler2D light,glass;
uniform float progress,time;
in vec2 uv;
out vec4 outColor;
void main(){
  vec2 p=(uv-.5)*2.52;
  float box=smoothstep(1.54,1.955,progress);
  vec3 col=textureLod(light,uv,0.).rgb;
  vec3 halo=textureLod(light,uv,2.7).rgb*.34+textureLod(light,uv,4.7).rgb*.22+textureLod(light,uv,6.3).rgb*.22;
  col+=halo*vec3(.63,.46,.33);
  if(box>0.){
    vec2 c=p/(1.04-.18*(1.-box));
    vec3 shell=texture(glass,clamp(.5+c*vec2(.5,-.5),0.,1.)).rgb;
    float rad=length(c+vec2(.02,-.01));
    float s=smoothstep(.36,.63,rad);
    float shine=pow(.5+.5*cos(c.x*5.-c.y*2.6-time*1.15),8.);
    vec3 reflections=shell*(.244+.756*s)*(.86+.24*shine)+shell*shine*vec3(.24,.21,.18)*s;
    reflections*=1.-smoothstep(.92,1.,max(abs(c.x),abs(c.y)));
    col+=box*(reflections+halo.ggr*vec3(.26,.12,.1)*s);
  }
  outColor=vec4(col,1.);
}`);
  const target = gl.FRAMEBUFFER,
    texture = gl.TEXTURE_2D,
    buffer = gl.RENDERBUFFER;
  const ms = gl.createFramebuffer(),
    out = gl.createFramebuffer();
  const backing = gl.createRenderbuffer(),
    depth = gl.createRenderbuffer();
  const picture = gl.createTexture(),
    frame = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(texture, frame);
  gl.texImage2D(texture, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, glass);
  gl.generateMipmap(texture);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(texture, picture);
  gl.texParameteri(texture, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(texture, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(texture, side, gl.CLAMP_TO_EDGE);
  gl.useProgram(finish.p);
  gl.uniform1i(finish.light, 0);
  gl.uniform1i(finish.glass, 1);
  let size = 0;

  function resize(w: number) {
    if (size === w) return;
    size = canvas.width = canvas.height = w;
    gl.viewport(0, 0, w, w);
    gl.bindFramebuffer(target, ms);
    const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    for (const [attachment, kind, b] of [
        [gl.COLOR_ATTACHMENT0, gl.RGBA8, backing],
        [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT16, depth]
      ] as const) {
      gl.bindRenderbuffer(buffer, b);
      gl.renderbufferStorageMultisample(buffer, samples, kind, w, w);
      gl.framebufferRenderbuffer(target, attachment, buffer, b);
    }
    if (gl.checkFramebufferStatus(target) !== gl.FRAMEBUFFER_COMPLETE) throw Error('Unavailable sample count');
    gl.bindFramebuffer(target, out);
    gl.bindTexture(texture, picture);
    gl.texImage2D(texture, 0, gl.RGBA8, w, w, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(target, gl.COLOR_ATTACHMENT0, texture, picture, 0);
    gl.bindFramebuffer(target, null)
  }

  function draw(t: number, k: number, x: number, y: number) {
    gl.bindFramebuffer(target, ms);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.useProgram(metal.p);
    gl.uniform1f(metal.time, t);
    gl.uniform1f(metal.progress, k);
    gl.uniform2f(metal.gaze, x, y);
    gl.uniform1f(metal.energy, Math.min(1.16, size / 1200));
    const n = size <= 670 ? 140 : 200;
    gl.uniform1i(metal.segments, n);
    if (k < .5) {
      gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform1i(metal.pass, 0);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (n + 1) * 2, 64);
    }
    gl.depthMask(false);
    gl.disable(gl.DEPTH_TEST);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1i(metal.pass, 1);
    gl.drawArraysInstanced(gl.LINE_STRIP, 0, n + 1, 802);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, out);
    gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(target, null);
    gl.bindTexture(texture, picture);
    gl.generateMipmap(texture);
    gl.useProgram(finish.p);
    gl.uniform1f(finish.time, t);
    gl.uniform1f(finish.progress, k);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  // Each mount owns a single WebGL context, shared by the introduction and the story.
  function dispose() {
    gl.useProgram(null)
    gl.deleteProgram(metal.p)
    gl.deleteProgram(finish.p)
    gl.deleteTexture(picture)
    gl.deleteTexture(frame)
    gl.deleteRenderbuffer(backing)
    gl.deleteRenderbuffer(depth)
    gl.deleteFramebuffer(ms)
    gl.deleteFramebuffer(out)
  }
  return {
    resize,
    draw,
    dispose
  }
}

export function embers(ctx: CanvasRenderingContext2D, points: number[][], t: number, mx: number, my: number, m: boolean) {
  const w = ctx.canvas.clientWidth,
    H = ctx.canvas.clientHeight;
  ctx.clearRect(0, 0, w, H);

  for (const [x, y, s, a, b] of points) {
    const X = (m ? x : .33 + .72 * x) * w + 12 * Math.sin(t * .23 + x * 22) + mx * 18 * s;
    const Y = (m ? .04 + .49 * y : y) * H + 15 * Math.cos(t * .19 + y * 23) + my * 13 * s;
    const opacity = Math.pow(s, 3) * (.42 + .31 * Math.sin(t * (.32 + .5 * b) + 22 * a)) * Math.min(1, m ? 1 : (x - .1) * 2) * Math.sin(Math.PI * y);
    if (opacity < .025) continue;
    ctx.fillStyle = 'rgba(255,' + Math.floor(124 + a * 84) + ',92,' + opacity + ')';
    ctx.beginPath();
    ctx.arc(X, Y, .25 + b * b * 1.05, 0, 6.29);
    ctx.fill();
    if (b > .92) {
      ctx.globalAlpha = .16;
      ctx.beginPath();
      ctx.arc(X, Y, 3.4, 0, 6.29);
      ctx.fill();
      ctx.globalAlpha = 1
    }
  }
}

export function drawTech(wc: CanvasRenderingContext2D, t: number, mode: number) {
  const w = wc.canvas.clientWidth,
    H = wc.canvas.clientHeight;
  wc.clearRect(0, 0, w, H);
  wc.save();
  wc.translate(w / 2, H / 2);
  wc.scale(w / 700, w / 700);
  const g = wc.createRadialGradient(0, 0, 0, 0, 0, 300);
  g.addColorStop(0, '#ff8b3e22');
  g.addColorStop(.6, '#e6632515');
  g.addColorStop(1, '#0000');
  wc.fillStyle = g;
  wc.fillRect(-340, -340, 680, 680);
  wc.rotate(-.36);
  wc.globalCompositeOperation = 'lighter';
  for (let j = 0; j < 90; j++) {
    const u = j / 89,
      q = u * Math.PI * 2;
    wc.beginPath();
    for (let k = 0; k <= 180; k++) {
      const a = k / 180 * Math.PI * 2,
        cos = Math.cos(a),
        sin = Math.sin(a),
        z = Math.sin(3 * a + q + t * .31),
        wave = Math.cos(q + t * .26);
      let x, y;
      switch (mode) {
        case 0: {
          let r = 185 + 48 * z + 16 * Math.cos(2 * a - t * .36);
          x = r * cos;
          y = r * sin * (.75 + .23 * wave) + 58 * Math.cos(3 * a + q + t * .31);
          break
        }
        case 1: {
          x = 202 * cos + 54 * sin;
          y = 86 * sin + 225 * (u - .5) + 18 * Math.sin(2 * a + t * .43 + q);
          break
        }
        case 2: {
          x = 215 * cos * Math.cos(q + t * .25);
          y = 215 * sin * .96 + 55 * cos * Math.sin(q + t * .25);
          break
        }
        case 3: {
          x = 210 * cos;
          y = 70 * sin + 120 * (u - .5) + 110 * Math.abs(cos) + 30 * Math.sin(q + t * .36);
          break
        }
      }
      wc.lineTo(x, y)
    }
    wc.strokeStyle = 'rgba(255,' + Math.round(114 + 65 * u) + ',78,' + (.19 + Math.pow(Math.cos(q + t * .31), 10) * .47) + ')';
    wc.lineWidth = .85;
    wc.stroke();
  }
  wc.restore();
}

import{af as se,O as kt,av as wt,aY as ft,F as le,az as fe,m as $,a1 as ve,ay as xe,aZ as ue,a_ as Ft,E as ee,V as oe,Q as je,Z as St,a$ as ye,b0 as Ot,b1 as Fe,b2 as Oe,b3 as dt,b4 as pt,ae as Lt,a7 as Vt,b5 as Bt,b6 as Gt,a9 as mt,G as jt,U as Ht,b7 as ze,aH as We,a5 as Wt,x as Qt,b8 as Zt,b9 as qt,ba as Xt,bb as Yt,A as bt,bc as Kt,bd as $t,be as Jt,aU as lt,a3 as Ie,aw as He,aC as ke,bf as ei,bg as ct,bh as ti,bi as ii,bj as oi,bk as si,am as ai,bl as st,aO as Qe,aG as ht,a2 as ce,bm as ri,bn as ni,as as li,bo as ci,z as yt,W as hi,s as ui,q as Tt,p as fi,bp as di,aN as gt,an as pi,aM as mi,bq as gi,ab as vi}from"./index-DvTqr4C2.js";import{R as xi}from"./RoundedBoxGeometry-CNUVpQ1z.js";const Me={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};class we{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Mi=new kt(-1,1,1,-1,0,1);class wi extends wt{constructor(){super(),this.setAttribute("position",new ft([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ft([0,2,0,0,2,0],2))}}const Si=new wi;class Ze{constructor(e){this._mesh=new se(Si,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Mi)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class bi extends we{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof le?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=fe.clone(e.uniforms),this.material=new le({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new Ze(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class vt extends we{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const a=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let r,h;this.inverse?(r=0,h=1):(r=1,h=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),s.buffers.stencil.setFunc(a.ALWAYS,r,4294967295),s.buffers.stencil.setClear(h),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(a.EQUAL,1,4294967295),s.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),s.buffers.stencil.setLocked(!0)}}class yi extends we{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class Ti{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new $);this._width=i.width,this._height=i.height,t=new ve(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:xe}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new bi(Me),this.copyPass.material.blending=ue,this.timer=new Ft}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let a=0,s=this.passes.length;a<s;a++){const r=this.passes[a];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){const h=this.renderer.getContext(),u=this.renderer.state.buffers.stencil;u.setFunc(h.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),u.setFunc(h.EQUAL,1,4294967295)}this.swapBuffers()}vt!==void 0&&(r instanceof vt?i=!0:r instanceof yi&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new $);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(i,a),this.renderTarget2.setSize(i,a);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,a)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Pi extends we{constructor(e,t,i=null,a=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=a,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ee}render(e,t,i){const a=e.autoClear;e.autoClear=!1;let s,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=a}}const Le={defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new $},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new je},cameraProjectionMatrixInverse:{value:new je},cameraWorldMatrix:{value:new je},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new oe(-1,-1,-1)},sceneBoxMax:{value:new oe(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).DEPTH_SWIZZLING;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).DEPTH_SWIZZLING;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif
			
			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				vec3 viewDir = normalize(-viewPos.xyz);
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Ve={defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},it={uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Ci(o=5){const e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=_i(e),i=t.length,a=new Uint8Array(i*4);for(let r=0;r<i;++r){const h=t[r],u=2*Math.PI*h/i,y=new oe(Math.cos(u),Math.sin(u),0).normalize();a[r*4]=(y.x*.5+.5)*255,a[r*4+1]=(y.y*.5+.5)*255,a[r*4+2]=127,a[r*4+3]=255}const s=new St(a,e,e);return s.wrapS=ye,s.wrapT=ye,s.needsUpdate=!0,s}function _i(o){const e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=e*e,i=Array(t).fill(0);let a=Math.floor(e/2),s=e-1;for(let r=1;r<=t;){if(a===-1&&s===e?(s=e-2,a=0):(s===e&&(s=0),a<0&&(a=e-1)),i[a*e+s]!==0){s-=2,a++;continue}else i[a*e+s]=r++;s++,a--}return i}const Be={defines:{SAMPLES:16,SAMPLE_VECTORS:Pt(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new $},cameraProjectionMatrixInverse:{value:new je},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
		#if DEPTH_VALUE_SOURCE == 1
			return textureLod(tDepth, uv.xy, 0.0).a;
		#else
			return textureLod(tDepth, uv.xy, 0.0).r;
		#endif
		}

		float fetchDepth(const ivec2 uv) {
			#if DEPTH_VALUE_SOURCE == 1
				return texelFetch(tDepth, uv.xy, 0).a;
			#else
				return texelFetch(tDepth, uv.xy, 0).r;
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
      		vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
    		mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function Pt(o,e,t){const i=Ei(o,e,t);let a="vec3[SAMPLES](";for(let s=0;s<o;s++){const r=i[s];a+=`vec3(${r.x}, ${r.y}, ${r.z})${s<o-1?",":")"}`}return a}function Ei(o,e,t){const i=[];for(let a=0;a<o;a++){const s=2*Math.PI*e*a/o,r=Math.pow(a/(o-1),t);i.push(new oe(Math.cos(s),Math.sin(s),r))}return i}class Di{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,a,s;const r=.5*(Math.sqrt(3)-1),h=(e+t)*r,u=Math.floor(e+h),y=Math.floor(t+h),w=(3-Math.sqrt(3))/6,_=(u+y)*w,E=u-_,S=y-_,p=e-E,D=t-S;let z,k;p>D?(z=1,k=0):(z=0,k=1);const b=p-z+w,N=D-k+w,R=p-1+2*w,m=D-1+2*w,x=u&255,l=y&255,T=this.perm[x+this.perm[l]]%12,c=this.perm[x+z+this.perm[l+k]]%12,C=this.perm[x+1+this.perm[l+1]]%12;let f=.5-p*p-D*D;f<0?i=0:(f*=f,i=f*f*this._dot(this.grad3[T],p,D));let n=.5-b*b-N*N;n<0?a=0:(n*=n,a=n*n*this._dot(this.grad3[c],b,N));let P=.5-R*R-m*m;return P<0?s=0:(P*=P,s=P*P*this._dot(this.grad3[C],R,m)),70*(i+a+s)}noise3d(e,t,i){let a,s,r,h;const y=(e+t+i)*.3333333333333333,w=Math.floor(e+y),_=Math.floor(t+y),E=Math.floor(i+y),S=1/6,p=(w+_+E)*S,D=w-p,z=_-p,k=E-p,b=e-D,N=t-z,R=i-k;let m,x,l,T,c,C;b>=N?N>=R?(m=1,x=0,l=0,T=1,c=1,C=0):b>=R?(m=1,x=0,l=0,T=1,c=0,C=1):(m=0,x=0,l=1,T=1,c=0,C=1):N<R?(m=0,x=0,l=1,T=0,c=1,C=1):b<R?(m=0,x=1,l=0,T=0,c=1,C=1):(m=0,x=1,l=0,T=1,c=1,C=0);const f=b-m+S,n=N-x+S,P=R-l+S,v=b-T+2*S,U=N-c+2*S,d=R-C+2*S,M=b-1+3*S,V=N-1+3*S,F=R-1+3*S,W=w&255,q=_&255,g=E&255,O=this.perm[W+this.perm[q+this.perm[g]]]%12,L=this.perm[W+m+this.perm[q+x+this.perm[g+l]]]%12,j=this.perm[W+T+this.perm[q+c+this.perm[g+C]]]%12,B=this.perm[W+1+this.perm[q+1+this.perm[g+1]]]%12;let G=.6-b*b-N*N-R*R;G<0?a=0:(G*=G,a=G*G*this._dot3(this.grad3[O],b,N,R));let Q=.6-f*f-n*n-P*P;Q<0?s=0:(Q*=Q,s=Q*Q*this._dot3(this.grad3[L],f,n,P));let Y=.6-v*v-U*U-d*d;Y<0?r=0:(Y*=Y,r=Y*Y*this._dot3(this.grad3[j],v,U,d));let J=.6-M*M-V*V-F*F;return J<0?h=0:(J*=J,h=J*J*this._dot3(this.grad3[B],M,V,F)),32*(a+s+r+h)}noise4d(e,t,i,a){const s=this.grad4,r=this.simplex,h=this.perm,u=(Math.sqrt(5)-1)/4,y=(5-Math.sqrt(5))/20;let w,_,E,S,p;const D=(e+t+i+a)*u,z=Math.floor(e+D),k=Math.floor(t+D),b=Math.floor(i+D),N=Math.floor(a+D),R=(z+k+b+N)*y,m=z-R,x=k-R,l=b-R,T=N-R,c=e-m,C=t-x,f=i-l,n=a-T,P=c>C?32:0,v=c>f?16:0,U=C>f?8:0,d=c>n?4:0,M=C>n?2:0,V=f>n?1:0,F=P+v+U+d+M+V,W=r[F][0]>=3?1:0,q=r[F][1]>=3?1:0,g=r[F][2]>=3?1:0,O=r[F][3]>=3?1:0,L=r[F][0]>=2?1:0,j=r[F][1]>=2?1:0,B=r[F][2]>=2?1:0,G=r[F][3]>=2?1:0,Q=r[F][0]>=1?1:0,Y=r[F][1]>=1?1:0,J=r[F][2]>=1?1:0,ae=r[F][3]>=1?1:0,re=c-W+y,te=C-q+y,K=f-g+y,ne=n-O+y,me=c-L+2*y,de=C-j+2*y,Se=f-B+2*y,be=n-G+2*y,qe=c-Q+3*y,Xe=C-Y+3*y,Ye=f-J+3*y,Ke=n-ae+3*y,$e=c-1+4*y,Je=C-1+4*y,et=f-1+4*y,tt=n-1+4*y,Pe=z&255,Ce=k&255,_e=b&255,Ee=N&255,At=h[Pe+h[Ce+h[_e+h[Ee]]]]%32,Nt=h[Pe+W+h[Ce+q+h[_e+g+h[Ee+O]]]]%32,Ut=h[Pe+L+h[Ce+j+h[_e+B+h[Ee+G]]]]%32,zt=h[Pe+Q+h[Ce+Y+h[_e+J+h[Ee+ae]]]]%32,It=h[Pe+1+h[Ce+1+h[_e+1+h[Ee+1]]]]%32;let De=.6-c*c-C*C-f*f-n*n;De<0?w=0:(De*=De,w=De*De*this._dot4(s[At],c,C,f,n));let Re=.6-re*re-te*te-K*K-ne*ne;Re<0?_=0:(Re*=Re,_=Re*Re*this._dot4(s[Nt],re,te,K,ne));let Ae=.6-me*me-de*de-Se*Se-be*be;Ae<0?E=0:(Ae*=Ae,E=Ae*Ae*this._dot4(s[Ut],me,de,Se,be));let Ne=.6-qe*qe-Xe*Xe-Ye*Ye-Ke*Ke;Ne<0?S=0:(Ne*=Ne,S=Ne*Ne*this._dot4(s[zt],qe,Xe,Ye,Ke));let Ue=.6-$e*$e-Je*Je-et*et-tt*tt;return Ue<0?p=0:(Ue*=Ue,p=Ue*Ue*this._dot4(s[It],$e,Je,et,tt)),27*(w+_+E+S+p)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,a){return e[0]*t+e[1]*i+e[2]*a}_dot4(e,t,i,a,s){return e[0]*t+e[1]*i+e[2]*a+e[3]*s}}class he extends we{constructor(e,t,i=512,a=512,s,r,h){super(),this.width=i,this.height=a,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ci(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new ve(this.width,this.height,{type:xe}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new le({defines:Object.assign({},Le.defines),uniforms:fe.clone(Le.uniforms),vertexShader:Le.vertexShader,fragmentShader:Le.fragmentShader,blending:ue,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Ot,this.normalMaterial.blending=ue,this.pdMaterial=new le({defines:Object.assign({},Be.defines),uniforms:fe.clone(Be.uniforms),vertexShader:Be.vertexShader,fragmentShader:Be.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new le({defines:Object.assign({},Ve.defines),uniforms:fe.clone(Ve.uniforms),vertexShader:Ve.vertexShader,fragmentShader:Ve.fragmentShader,blending:ue}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new le({uniforms:fe.clone(Me.uniforms),vertexShader:Me.vertexShader,fragmentShader:Me.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:pt,blendDst:Oe,blendEquation:Fe,blendSrcAlpha:dt,blendDstAlpha:Oe,blendEquationAlpha:Fe}),this.blendMaterial=new le({uniforms:fe.clone(it.uniforms),vertexShader:it.vertexShader,fragmentShader:it.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Lt,blendSrc:pt,blendDst:Oe,blendEquation:Fe,blendSrcAlpha:dt,blendDstAlpha:Oe,blendEquationAlpha:Fe}),this._fsQuad=new Ze(null),this._originalClearColor=new ee,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),r!==void 0&&this.updateGtaoMaterial(r),h!==void 0&&this.updatePdMaterial(h)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Vt,this.depthTexture.format=Bt,this.depthTexture.type=Gt,this.normalRenderTarget=new ve(this.width,this.height,{minFilter:mt,magFilter:mt,type:xe,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);const i=this.normalTexture?1:0,a=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.defines.DEPTH_SWIZZLING=a,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.defines.DEPTH_SWIZZLING=a,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Pt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case he.OUTPUT.Off:break;case he.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=ue,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=ue,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=ue,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=ue,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=ue,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,a,s){e.getClearColor(this._originalClearColor);const r=e.getClearAlpha(),h=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,a!=null&&(e.setClearColor(a),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=h,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_renderOverride(e,t,i,a,s){e.getClearColor(this._originalClearColor);const r=e.getClearAlpha(),h=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,a=t.clearColor||a,s=t.clearAlpha||s,a!=null&&(e.setClearColor(a),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=h,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_overrideVisibility(){const e=this.scene,t=this._visibilityCache;e.traverse(function(i){(i.isPoints||i.isLine||i.isLine2)&&i.visible&&(i.visible=!1,t.push(i))})}_restoreVisibility(){const e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){const t=new Di,i=e*e*4,a=new Uint8Array(i);for(let r=0;r<e;r++)for(let h=0;h<e;h++){const u=r,y=h;a[(r*e+h)*4]=(t.noise(u,y)*.5+.5)*255,a[(r*e+h)*4+1]=(t.noise(u+e,y)*.5+.5)*255,a[(r*e+h)*4+2]=(t.noise(u,y+e)*.5+.5)*255,a[(r*e+h)*4+3]=(t.noise(u+e,y+e)*.5+.5)*255}const s=new St(a,e,e,jt,Ht);return s.wrapS=ye,s.wrapT=ye,s.needsUpdate=!0,s}}he.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};const Ri={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ee(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};class Te extends we{constructor(e,t=1,i,a){super(),this.strength=t,this.radius=i,this.threshold=a,this.resolution=e!==void 0?new $(e.x,e.y):new $(256,256),this.clearColor=new ee(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new ve(s,r,{type:xe}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let w=0;w<this.nMips;w++){const _=new ve(s,r,{type:xe});_.texture.name="UnrealBloomPass.h"+w,_.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(_);const E=new ve(s,r,{type:xe});E.texture.name="UnrealBloomPass.v"+w,E.texture.generateMipmaps=!1,this.renderTargetsVertical.push(E),s=Math.round(s/2),r=Math.round(r/2)}const h=Ri;this.highPassUniforms=fe.clone(h.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new le({uniforms:this.highPassUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader}),this.separableBlurMaterials=[];const u=[6,10,14,18,22];s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let w=0;w<this.nMips;w++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(u[w])),this.separableBlurMaterials[w].uniforms.invSize.value=new $(1/s,1/r),s=Math.round(s/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const y=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=y,this.bloomTintColors=[new oe(1,1,1),new oe(1,1,1),new oe(1,1,1),new oe(1,1,1),new oe(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=fe.clone(Me.uniforms),this.blendMaterial=new le({uniforms:this.copyUniforms,vertexShader:Me.vertexShader,fragmentShader:Me.fragmentShader,premultipliedAlpha:!0,blending:ze,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ee,this._oldClearAlpha=1,this._basic=new We,this._fsQuad=new Ze(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),a=Math.round(t/2);this.renderTargetBright.setSize(i,a);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,a),this.renderTargetsVertical[s].setSize(i,a),this.separableBlurMaterials[s].uniforms.invSize.value=new $(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2)}render(e,t,i,a,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let h=this.renderTargetBright;for(let u=0;u<this.nMips;u++)this._fsQuad.material=this.separableBlurMaterials[u],this.separableBlurMaterials[u].uniforms.colorTexture.value=h.texture,this.separableBlurMaterials[u].uniforms.direction.value=Te.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[u]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[u].uniforms.colorTexture.value=this.renderTargetsHorizontal[u].texture,this.separableBlurMaterials[u].uniforms.direction.value=Te.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[u]),e.clear(),this._fsQuad.render(e),h=this.renderTargetsVertical[u];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const t=[],i=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(i*i))/i);return new le({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new $(.5,.5)},direction:{value:new $(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float gaussianCoefficients[KERNEL_RADIUS];

				void main() {

					float weightSum = gaussianCoefficients[0];
					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * weightSum;

					for ( int i = 1; i < KERNEL_RADIUS; i ++ ) {

						float x = float( i );
						float w = gaussianCoefficients[i];
						vec2 uvOffset = direction * invSize * x;
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * w;

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new le({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}}Te.BlurDirectionX=new $(1,0);Te.BlurDirectionY=new $(0,1);const Ge={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};class Ai extends we{constructor(){super(),this.isOutputPass=!0,this.uniforms=fe.clone(Ge.uniforms),this.material=new Wt({name:Ge.name,uniforms:this.uniforms,vertexShader:Ge.vertexShader,fragmentShader:Ge.fragmentShader}),this._fsQuad=new Ze(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Qt.getTransfer(this._outputColorSpace)===Zt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===qt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Xt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===Yt?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===bt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===$t?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===Jt&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const ie=(o,e=0,t=1)=>Math.max(e,Math.min(t,o)),A=(o,e,t)=>{const i=ie((o-e)/(t-e));return i*i*(3-2*i)},Z=(o,e,t)=>o+(e-o)*t,xt=[.61803,.75488,.56984,.8191,.67104,.54971,.85667,.73391,.62877,.79237,.58813,.70711],I=(o,e=0)=>{const t=(o+1)*xt[e%xt.length]+e*.3719;return t-Math.floor(t)};let ge=null;const Ni=()=>{if(ge)return ge;const o=256,e=document.createElement("canvas");e.width=e.height=o;const t=e.getContext("2d"),i=t.createImageData(o,o);let a=7;const s=()=>(a=a*16807%2147483647)/2147483647,r=[32,8,2].map(h=>{const u=o/h,y=Float32Array.from({length:u*u},s);return(w,_)=>{const E=w/h,S=_/h,p=Math.floor(E),D=Math.floor(S),z=E-p,k=S-D,b=(N,R)=>y[R%u*u+N%u|0];return Z(Z(b(p,D),b(p+1,D),z),Z(b(p,D+1),b(p+1,D+1),z),k)}});for(let h=0;h<o;h++)for(let u=0;u<o;u++){const y=255*(.45*r[0](u,h)+.33*r[1](u,h)+.22*r[2](u,h)),w=4*(h*o+u);i.data[w]=i.data[w+1]=i.data[w+2]=y,i.data[w+3]=255}return t.putImageData(i,0,0),ge=new Qe(e),ge.wrapS=ge.wrapT=ye,ge.repeat.set(.35,.35),ge};function X(o,e={}){const{rim:t=0,rimColor:i=16777215,flat:a=!1,...s}=e,r=new ei({color:o,roughness:.35,metalness:0,...a?{}:{bumpMap:Ni(),bumpScale:.6},...s});if(t){const h=new ee(i);r.onBeforeCompile=u=>{u.uniforms.rimC={value:h},u.uniforms.rimK={value:t},u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rimC; uniform float rimK;`).replace("#include <opaque_fragment>",`outgoingLight += rimC * rimK * pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>"rim"}return r}const H={silicon:()=>X(6714764,{metalness:.45,roughness:.36,rim:.18,rimColor:10466520}),oxide:()=>X(10470374,{roughness:.16,clearcoat:.7,clearcoatRoughness:.2,rim:.5,rimColor:12574975}),resist:()=>X(13711455,{roughness:.28,clearcoat:.7,clearcoatRoughness:.2,rim:.5,rimColor:16748462,flat:!0}),copper:()=>X(15237695,{metalness:.55,roughness:.32,rim:.25,rimColor:16762010}),gold:()=>X(16762460,{metalness:.9,roughness:.28,flat:!0}),steel:()=>X(13226718,{metalness:.8,roughness:.3,flat:!0,rim:.25,rimColor:15134459}),atom:(o,e=.5)=>X(o,{roughness:.24,clearcoat:.8,clearcoatRoughness:.18,rim:e,rimColor:o,flat:!0})},Ct=new lt(1,24,16),_t=new lt(1,14,10),Et=new Ie(1,1,1,10,1,!0),Dt=(()=>{const o=new Ie(.12,1,1,12,1,!0),e=o.attributes.position,t=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){const a=e.getY(i)<0?1:0;t.set([a,a,a],i*3)}return o.setAttribute("color",new He(t,3)),o.translate(0,.5,0),o})();function pe(){const o=new ke,e=(w,_,E=0,S=0,p=0)=>{const D=new se(w,_);return D.position.set(E,S,p),D.castShadow=D.receiveShadow=!0,o.add(D),D},t=(w,_,E,S,p,D,z,k=.05)=>e(new xi(S,p,D,3,Math.min(k,p/2.1,S/2.1)),z,w,_+p/2,E),i=(w,_,E,S=0,p=0)=>{const D=new st(w,{depth:_,bevelEnabled:p>0,bevelSize:p,bevelThickness:p,bevelSegments:3,curveSegments:40});return D.translate(0,0,S-_),e(D,E)},a=(w,_,E,S,p=.05)=>{const D=new st(w,{depth:E-2*p,bevelEnabled:p>0,bevelSize:p,bevelOffset:-p,bevelThickness:p,bevelSegments:4,curveSegments:48});return D.translate(0,0,p),D.rotateX(-Math.PI/2),e(D,S,0,_,0)},s=(w,_,E="fine")=>{const S=new ai({fine:Ct,plain:_t,rod:Et,tail:Dt}[E],_,w),p=S.instanceMatrix.array;S.frustumCulled=!1;const D=E==="tail"||_.isMeshBasicMaterial;S.castShadow=S.receiveShadow=!D,S.userData.air=D,p.fill(0);for(let k=0;k<w;k++)p[16*k+15]=1;o.add(S);const z=new ee;return{o:S,set(k,b,N,R,m,x=m){const l=16*k;p[l]=p[l+10]=m,p[l+5]=m?x:0,p[l+1]=p[l+2]=p[l+4]=p[l+6]=p[l+8]=p[l+9]=0,p[l+12]=b,p[l+13]=N,p[l+14]=R},link(k,b,N,R,m,x,l,T){const c=16*k,C=m-b,f=x-N,n=l-R,P=Math.hypot(C,f,n)||1e-6,v=Math.hypot(C,n),U=v>1e-4?n/v:1,d=v>1e-4?-C/v:0,M=(0*n-d*f)/P,V=(d*C-U*n)/P,F=(U*f-0*C)/P;p[c]=U*T,p[c+1]=0,p[c+2]=d*T,p[c+4]=T?C:0,p[c+5]=T?f:0,p[c+6]=T?n:0,p[c+8]=M*T,p[c+9]=V*T,p[c+10]=F*T,p[c+12]=(b+m)/2,p[c+13]=(N+x)/2,p[c+14]=(R+l)/2},tint(k,b,N=1){S.setColorAt(k,z.copy(b).multiplyScalar(N))},done(){S.instanceMatrix.needsUpdate=!0,S.instanceColor&&(S.instanceColor.needsUpdate=!0)}}},r=(w,_=2,E={})=>new We({color:new ee(w).multiplyScalar(_),fog:!1,...E});return{group:o,put:e,block:t,extrude:i,plate:a,swarm:s,light:r,trail:(w,_=1)=>r(w,_,{vertexColors:!0,blending:ze,transparent:!0,depthWrite:!1,side:ht}),puff:(w,_,E,S,p,D,z)=>{const k=new oi(new si({map:Ui(),color:w,transparent:!0,depthWrite:!1,blending:ze,opacity:z,fog:!1}));return k.position.set(_,E,S),k.scale.set(p,D,1),k.userData.air=!0,o.add(k),k},lamp:(w,_)=>{const E=new ii(w,0,_,1.6);return o.add(E),E}}}let ot=null;const Ui=()=>{if(ot)return ot;const o=document.createElement("canvas");o.width=o.height=128;const e=o.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++)t.addColorStop(i/8,`rgba(255,255,255,${(1-A(i/8,0,1))**1.4})`);return e.fillStyle=t,e.fillRect(0,0,128,128),ot=new Qe(o)},zi=new Set([Ct,_t,Et,Dt]);function Mt(o,e,t){const i=new ct,a=t.filter(s=>s[1]===0).sort((s,r)=>s[0]-r[0]);i.moveTo(-o,0);for(const[s,,r]of a)i.lineTo(s-r,0),i.absarc(s,0,r,Math.PI,0,!0);i.lineTo(o,0),i.lineTo(o,e),i.lineTo(-o,e),i.closePath();for(const[s,r,h]of t)if(r>0){const u=new ti;u.absarc(s,r,h,0,2*Math.PI,!0),i.holes.push(u)}return i}function Rt(o,e,t,i){const a=[],s=new Map,r=[[[0,0],[.5,.5]],[[.25,.25],[.75,.75]],[[.5,0],[0,.5]],[[.75,.25],[.25,.75]]];for(let u=0;u<t;u++)for(let y=0;y<o;y++)for(let w=0;w<e;w++)for(const[_,E]of r[u%4]){const S=y+_,p=w+E;s.set([u,S,p].join(),a.length),a.push({x:(S-o/2)*i,z:-p*i,layer:u,id:a.length})}const h=[];for(let u=0;u<t-1;u++)for(let y=0;y<o;y++)for(let w=0;w<e;w++)for(const[_,E]of r[u%4])for(const S of[[.25,.25],[-.25,-.25],[.25,-.25],[-.25,.25]]){const p=s.get([u+1,y+_+S[0],w+E+S[1]].join());p!==void 0&&h.push([s.get([u,y+_,w+E].join()),p])}return{sites:a,bonds:h}}const ut=1.3,at=ut/4;function Ii(){const o=pe(),e=21,{sites:t,bonds:i}=Rt(8,3,e,ut),a=o.swarm(t.length,H.atom(16777215,.4),"plain"),s=o.swarm(i.length,H.atom(10466511,.1),"rod"),r=300,h=o.swarm(r,(()=>{const b=H.atom(16742958,.8);return b.emissive.set(16730636),b.emissiveIntensity=.75,b})(),"plain"),u=o.puff(16756833,0,0,0,1.5,1.5,0),y=o.lamp(16738848,12);y.position.set(0,-2.4,2),y.intensity=40,o.puff(16734740,0,-4.2,-2,24,8,.5);const w=new ee(11124956),_=new ee(16747068),E=new ee,S=t.filter(b=>b.layer===7&&b.z>-.7).sort((b,N)=>Math.abs(b.x)-Math.abs(N.x))[0],p=new Float32Array(t.length*3),D=b=>5+3.4*A(b,3.5,9.5)+10.6*A(b,9.2,15),z=(b,N)=>ie((D(N)-b.layer-I(b.id)*.8)/.9),k=(b,N)=>{const R=A(z(b,N),0,1),m=1-R;return[b.x+m*(I(b.id,1)-.5)*1.6+.012*Math.sin(N*7+b.id),Z(-.9-I(b.id,2)*.7,(D(N)-b.layer-.9)*at,R),b.z+m*(I(b.id,3)-.5)*.8]};return{group:o.group,sky:{top:"#3a4a66",mid:"#2a1d22",low:"#3a1508",glow:"#7ea6d8"},fog:[10,22],key:15266047,fill:16752742,shots:[[0,[0,-.5,0],8.4,.24,.02],[4.4,[0,-.3,0],7.6,.16,.02],[6,[S.x,.25,S.z],4.3,.1,.1],[9.4,[S.x,.35,S.z],4,-.08,.1],[11.2,[0,1.5,-.5],9.6,-.16,.04],[15,[0,1.7,-.5],9,-.02,.04]],tags:[{text:"줄을 맞춘 결정",at:[1.8,1.25,.2],from:.6,to:5},{text:"녹은 실리콘",at:[-1.7,-1.9,.2],from:.6,to:5},{text:"빈자리에 쏙",at:b=>{const N=k(S,b);return[N[0],N[1]-.2,N[2]]},from:8.3,to:9.7,line:-1},{text:"끊기지 않는 한 덩어리",at:[0,2.6,.4],from:11,to:15}],step(b){const N=D(b);for(const x of t){const[l,T,c]=k(x,b),C=z(x,b);p.set([l,T,c],x.id*3),a.set(x.id,l,T,c,C>0?.185*Math.min(1,C*6):0),a.tint(x.id,E.lerpColors(_,w,ie((N-x.layer-.8)/2.6)))}a.done(),i.forEach(([x,l],T)=>{const c=A(N-t[l].layer-.8,.9,1.3),C=x*3,f=l*3;s.link(T,p[C],p[C+1],p[C+2],p[f],p[f+1],p[f+2],.045*c)}),s.done();for(let x=0;x<r;x++){const l=b*(.9+.7*I(x,3))+x*1.7;h.set(x,(I(x)-.5)*12+.24*Math.sin(l*1.9),-.55-I(x,1)*3.6+.16*Math.cos(l*1.6),.5-I(x,2)*4+.2*Math.sin(l*1.2),.185)}h.done();const R=ie((N-7-I(S.id)*.8)/.9),m=R>.55&&b<9.4?A(R,.55,1)*(1-A(b,8.4,9.3)):0;u.position.set(p[S.id*3],p[S.id*3+1],p[S.id*3+2]),u.material.opacity=.9*m}}}function ki(){const o=pe(),e=15,{sites:t,bonds:i}=Rt(9,2,e,ut),a=.4,s=o.swarm(t.length,H.atom(16777215,.35),"plain"),r=o.swarm(i.length,H.atom(10465478,.1),"rod"),h=o.swarm(i.length,H.atom(3120127,.9),"plain"),u=22,y=o.swarm(2*u,H.atom(3120127,1)),w=o.swarm(u,H.atom(3120127,.6),"rod"),_=o.block(0,-.012,.35,16,.024,.03,o.light(16765066,1.5,{transparent:!0,opacity:0}),.01),E=o.lamp(16742972,16);_.castShadow=!1,_.userData.air=!0,E.position.set(5,5,3),E.intensity=26;const S=new ee(8228002),p=new ee(11124698),D=new ee,z=new Float32Array(t.length*3),k=R=>6.6*Math.sqrt(ie((R-4.7)/10.1)),b=(R,m)=>ie(R-m),N=(R,m)=>{let x=0;for(let l=m;l<e;l++)x+=b(R,l);return x*a};return{group:o.group,sky:{top:"#6a2a14",mid:"#2e1614",low:"#120d12",glow:"#ff8a4a"},fog:[10,22],key:16773346,fill:16751206,shots:[[0,[0,1,0],8,.24,.12],[4.2,[0,.7,0],7,.16,.14],[6,[.2,.3,0],5.6,.14,.14],[9.4,[.2,.3,0],5.2,-.04,.1],[11.2,[0,-.35,0],10.4,-.1,.04],[15,[0,-.35,0],10,.02,.04]],tags:[{text:"산소",at:[-1.3,2.2,.3],from:.5,to:4.6},{text:"실리콘",at:[1.6,-.45,.3],from:.5,to:4.6},{text:"사이사이에 산소가 끼어요",at:R=>[1.2,N(k(R),1)*.55+.1,.4],from:6,to:9.6},{text:"산화막",at:R=>[2.3,N(k(R),0)*.62,.4],from:10.8,to:15},{text:"원래 겉면",at:[-2.5,0,.5],from:10.8,to:15},{text:"아직 실리콘",at:[2.1,-2.6,.4],from:10.8,to:15}],step(R){const m=k(R),x=Array.from({length:e},(c,C)=>N(m,C));for(const c of t){const C=b(m,c.layer),f=c.x+C*(I(c.id,1)-.5)*.3,n=-c.layer*at-.16+x[c.layer]+C*(I(c.id,2)-.5)*.16,P=c.z+C*(I(c.id,3)-.5)*.3;z.set([f,n,P],c.id*3),s.set(c.id,f,n,P,.185),s.tint(c.id,D.lerpColors(S,p,C))}s.done(),i.forEach(([c,C],f)=>{const n=c*3,P=C*3,v=A(b(m,t[c].layer),.2+.4*I(f),.6+.4*I(f));r.link(f,z[n],z[n+1],z[n+2],z[P],z[P+1],z[P+2],.045),h.set(f,(z[n]+z[P])/2+.05*v*Math.sin(f),(z[n+1]+z[P+1])/2,(z[n+2]+z[P+2])/2+.06*v,.125*v)}),r.done(),h.done();const l=x[0]+.1,T=-m*at+.1;for(let c=0;c<u;c++){const C=c%3===0,f=C?4.2:3+I(c,4),n=(R/f+I(c))%1,P=(I(c,1)-.5)*7,v=.35-I(c,2)*3,U=R*2.4+c*2,d=C?n<.5?Z(5.4,l,n*2):Z(l,Math.min(T,l),(n-.5)*2):l+.1+5*Math.abs(2*n-1),M=P+.5*Math.sin(n*7+c)*(C&&n>.5?.5:1),V=.13*(n<.06?n/.06:n>.95?(1-n)/.05:1),F=V*Math.cos(U),W=V*Math.sin(U);y.set(2*c,M+F,d+W,v,V),y.set(2*c+1,M-F,d-W,v,V),w.link(c,M+F,d+W,v,M-F,d-W,v,V*.45)}y.done(),w.done(),_.material.opacity=.9*A(R,10.4,11.4)}}}function Fi(){const o=pe(),e=18,t=14,i=1.7,a=.85,s=1,r=8;o.put(new ce(2*e,8,t),H.silicon(),0,-4.8,-t/2),o.block(0,-.8,-t/2,2*e,.8,t,H.oxide(),.01);const h=H.resist(),u=H.resist(),y=u.color.clone(),w=new ee(16752048),_=[];for(let l=-r;l<=r;l++)_.push(o.block(l*i,0,-t/2,a+.012,s-.006,t-.01,u,.008)),o.block((l+.5)*i,0,-t/2,i-a,s,t,h,.06);const E=5.3,S=1.75,p=o.light(9399295,.55,{transparent:!0,opacity:.5,blending:ze,depthWrite:!1,side:ht}),D=new ke;o.group.add(D);for(let l=-2;l<=2;l++){const T=a/2,c=l*i,C=new ct([new $(c-T,s),new $(c+T,s),new $((c+T)*S,E),new $((c-T)*S,E)]),f=new ri(C);for(let n=0;n<5;n++){const P=new se(f,p);P.position.z=-.1-n*.6,P.userData.air=!0,o.group.add(P)}}const z=X(2106927,{metalness:.8,roughness:.3});for(let l=-2;l<=1;l++){const T=new se(new ce((i-a)*S,.1,3.2),z);T.position.set((l+.5)*i*S,E,-1.4),D.add(T)}for(const l of[-1,1]){const T=new se(new ce(2.6,.1,3.2),z);T.position.set(l*((2*i+a/2)*S+1.3),E,-1.4),D.add(T)}const k=new se(new ce(14,.16,3.2),X(12575999,{transparent:!0,opacity:.22,roughness:.06,rim:.5,rimColor:12575999,flat:!0}));k.position.set(0,E+.14,-1.4),D.add(k);const b=new se(new lt(1,48,32),X(11132159,{transparent:!0,opacity:.3,roughness:.03,clearcoat:1,rim:1.1,rimColor:13233407,flat:!0,depthWrite:!1}));b.scale.set(4.3,.62,2.4),b.position.set(0,3.1,-1.4),D.add(b);const N=o.block(0,0,-t/2+.03,2*e,1,t,X(4175103,{transparent:!0,opacity:.34,roughness:.05,rim:.7,rimColor:10477823,flat:!0,depthWrite:!1}),.02);N.castShadow=!1;const R=o.swarm(130,H.atom(16747427,.6),"plain"),m=o.swarm(60,o.light(11967487,2.2)),x=o.lamp(9399295,7);return x.position.set(0,2.4,1),{group:o.group,sky:{top:"#4a3f3a",mid:"#2a2529",low:"#121218",glow:"#ffc878"},fog:[12,26],key:16771010,fill:16758896,shots:[[0,[0,2.7,-.6],11,.28,.09],[4.3,[0,2.7,-.6],10.4,.18,.09],[6,[0,.9,0],5,.16,.24],[9.3,[0,.8,0],4.8,-.02,.22],[11,[0,.7,0],7,-.14,.3],[15,[0,.55,0],6.6,.06,.34]],tags:[{text:"회로 그림판",at:[-1.49,E-.05,.3],from:.4,to:4.4},{text:"렌즈 · 그림을 줄여요",at:[2.4,3.1,.6],from:1.2,to:4.5},{text:"감광막",at:[2.55,.5,.1],from:.4,to:4.8},{text:"빛을 받은 곳",at:[0,.5,.1],from:6,to:9.8},{text:"가려진 곳",at:[i/2,s,-.3],from:6,to:9.6,line:1},{text:"현상액",at:[-1.9,1.45,.1],from:10.6,to:12.8},{text:"남은 감광막이 가림막이 돼요",at:[i/2,.5,.1],from:13.4,to:15}],step(l){const T=A(l,.6,1.8)*(1-A(l,9.3,10)),c=A(l,9.3,10.6);p.opacity=.2*T,x.intensity=9*T,D.position.y=c*7,D.visible=c<1,u.color.lerpColors(y,w,A(l,4.8,9)),u.emissive.set(16734854),u.emissiveIntensity=.38*A(l,4.8,9);const C=A(l,11.2,13.3);_.forEach(n=>{n.visible=C<.995,n.scale.y=Math.max(.01,1-C),n.position.y=(s-.006)*n.scale.y/2});const f=1.55*A(l,10.1,11)*(1-A(l,13.2,14.1));N.visible=f>.02,N.scale.y=Math.max(.01,f),N.position.y=f/2+.01;for(let n=0;n<130;n++){const P=11.2+I(n)*1.9,v=ie((l-P)/1.3),U=(Math.round((I(n,1)-.5)*8)+0)*i+(I(n,2)-.5)*a*.8;R.set(n,U+.5*v*Math.sin(n),Z(s*(1-A(P,11.2,13.3)),1.35,A(v,0,.8)),.06-I(n,3)*4,v>0&&v<1&&f>.6?.075*(1-v)+.015:0)}R.done();for(let n=0;n<60;n++){const P=(l*.5+I(n))%1,v=(n%5-2)*i+(I(n,1)-.5)*a*.8,U=Z(E,s,P);m.set(n,v*Z(1,S,(U-s)/(E-s)),U,-.1-I(n,2)*2.3,.032*T)}m.done()}}}function Oi(){const o=pe(),e=18,t=16,i=.4,a=31,s=12,r=4,h=a*s;o.put(new ce(2*e,8,t),H.silicon(),0,-4,-t/2);const u=H.atom(8363007,.55),y=o.swarm(h*r,u,"plain"),w=[o.block(0,0,-t/2-s*i*.86-.1,2*e,1,t,X(9151733,{rim:.4,rimColor:11124223,roughness:.4}),.05),...[-1,1].map(f=>o.block(f*(e/2+a*i/2+.05),0,-3,e,1,6,X(9151733,{rim:.4,rimColor:11124223,roughness:.4}),.05))],_=10,E=Array.from({length:_},(f,n)=>({x:n?(n-5)*1.7+(I(n)-.5):0,y:n?4+I(n,1)*1.5:4.2,z:n?-1.4-I(n,2)*3:.2,t:n?1.4+I(n,3)*1.7:2})),S=o.swarm(_,H.atom(8363007,.7)),p=o.swarm(_*4,H.atom(13226722,.35)),D=o.swarm(_*4,H.steel(),"rod"),z=o.puff(12175615,0,0,0,.9,.9,0),k=Array.from({length:7},(f,n)=>o.puff(n%2?5209087:9399295,(n-3)*2.7,6+I(n),-3-I(n,1)*3,9,4.4,.3)),b=f=>{const n=Math.floor(f/h),P=f%h,v=Math.floor(P/a);return{j:n,x:(P%a-(a-1)/2)*i+(v%2?i/2:0)+(n%2?i/2:0),y:.18+n*i*.82,z:-.08-v*i*.86-(n%2?i*.29:0)}},N=(f,n)=>n===0?4.9+I(f)*4.2:8+(n-1)*1.75+I(f)*2,R=(a-1)/2,m=6.1,x=[[.94,.33,0],[-.94,.33,0],[0,-.33,.94],[0,.6,-.8]],l=(f,n)=>{const P=b(n),v=n===R?m:N(n,P.j),U=n===R?2.2:1,d=ie((f-v)/U),M=ie(d/.6),V=1-A(d,.6,1),F=n===R?-1.15:(I(n,3)-.5)*1.3;return{u:d,x:P.x+V*F,y:Z(P.y+3.4,P.y+(n===R?.3:.1)*V,M*(.5+.5*M)),z:P.z+V*(n===R?.1:(I(n,4)-.5)*.5),t0:v,long:U}},T=(f,n)=>{const P=E[f];return[P.x+.1*Math.sin(n*.9+f*2),P.y+.08*Math.cos(n*1.1+f)-A(n,P.t,P.t+1.1)*.55*A(n,P.t,6),P.z]},c=(f,n,P)=>{const v=x[n],U=A(P,E[f].t,E[f].t+1.1),d=P*.5+f,M=(f?.8:1.15)*(.44+U*(1+.5*I(f,5+n))),[V,F,W]=T(f,P);return[V+(v[0]*Math.cos(d)+v[2]*Math.sin(d))*M,F+v[1]*M+U*(.5+.9*I(f,9+n)),W+(v[2]*Math.cos(d)-v[0]*Math.sin(d))*M]},C=[4,2];return{group:o.group,sky:{top:"#26357c",mid:"#171d3c",low:"#0c0f18",glow:"#6f8dff"},fog:[11,25],key:14082303,fill:8360959,shots:[[0,[0,3.2,0],8,.16,.06],[4.3,[0,3,0],7.4,.08,.08],[6,[-.2,.75,0],4.3,.12,.34],[9.3,[0,.6,0],4,-.04,.32],[11,[0,1,0],8.2,-.12,.16],[15,[0,.95,0],7.6,.02,.16]],tags:[{text:"재료 가스",at:[0,3.7,.5],from:.3,to:2.1,line:-1},{text:"막이 될 조각",at:f=>{const n=T(0,f);return[n[0],n[1]-.3,n[2]]},from:2.9,to:4.9,line:-1},{text:"떨어져 나간 조각",at:f=>{const n=c(C[0],C[1],f);return[n[0],n[1]-.13,n[2]]},from:2.9,to:4.9,line:-1},{text:"자리를 찾아 붙어요",at:f=>{const n=l(f,R);return[n.x,n.y+.2,n.z]},from:7.5,to:9.4,line:1},{text:"새로 쌓인 막",at:f=>[1.9,.1+.34*Z(1,4,A(f,9,14))*.5,.25],from:11,to:15},{text:"웨이퍼",at:[1.9,-.75,.2],from:11,to:15}],step(f){for(let d=0;d<h*r;d++){const M=l(f,d);y.set(d,M.x,M.y,M.z,M.u>0?Z(.12,.215,A(M.u,.5,.9))*Math.min(1,M.u*8):0)}y.done();const n=r*i*.82*A(f,5,14);w.forEach(d=>{d.visible=n>.02,d.scale.y=Math.max(.01,n),d.position.y=n/2});const P=l(f,R),v=A(P.u,.55,.64)*(1-A(P.u,.64,.9)),U=A(P.u,.94,1)*(1-A(f,m+2.3,m+3));z.position.set(P.x,P.y+.12,P.z),z.material.opacity=.9*Math.max(.75*A(P.u,0,.1)*(1-A(P.u,.9,1)),v,U),E.forEach((d,M)=>{const V=A(f,d.t,d.t+1.1),F=M?.8:1.15,W=1-A(f,4.7,5.6),[q,g]=T(M,f);S.set(M,q,g,d.z,.25*F*W),x.forEach((O,L)=>{const[j,B,G]=c(M,L,f);p.set(4*M+L,j,B,G,.15*F*W),D.link(4*M+L,q,g,d.z,j,B,G,V<.12?.045*F*W:0)})}),S.done(),p.done(),D.done(),k.forEach((d,M)=>{d.position.x=(M-3)*2.7+.6*Math.sin(f*.35+M*1.7),d.material.opacity=(.22+.1*Math.sin(f*.9+M*2.1))*A(f,.2,1.6)})}}}function Li(){const o=pe(),e=2.1,t=.5,i=.82,a=3.1,s=.285,r=8,h=[-a,0,a],u=[];for(let d=0;d<5;d++)for(let M=-5;M<=5;M++)u.push([M*a+(d%2?a/2:0),d*2.5,i]);const y=18,w=16;o.put(new ce(2*y,8,w),H.silicon(),0,-4,-w/2),o.plate(Mt(y,w,u),0,e,H.oxide(),.012),o.plate(Mt(y,w,u),e,t,H.resist(),.07);const _=new ct;_.absarc(0,0,i+.03,0,Math.PI,!1),_.closePath();const E=new st(_,{depth:1,bevelEnabled:!1,curveSegments:40});E.rotateX(-Math.PI/2);const S=H.oxide(),p=u.map(([d,M])=>M===0?o.put(E,S,d,0,.004):o.put(new Ie(i-.004,i-.004,1,40).translate(0,.5,0),S,d,0,-M)),D=[],z=[],k=d=>d<7?5.5+d*.68:10.1+(d-7)*.148;for(let d=0;d<r;d++){const M=e-s*.45-d*(e/r),V=[];for(let F=-3;F<=3;F++)for(let W=0;W<=3;W++){const q=(F+(W%2?.5:0))*s,g=-W*s*.87-.1;Math.hypot(q,g)<i-.1&&V.push([q,g])}for(const F of[0,1,2]){const W=[2,0,3,1];for(let q=0;q<4;q++){const g=d*4+W.indexOf(q),O=k(g)+(F===1?0:F?.24:-.2),L=V.filter(([j,B])=>Math.min(3,Math.floor((j+i)/(2*i)*4))===q);L.length&&(L.forEach(([j,B])=>D.push({hole:F,x:h[F]+j,y:M,z:B,t:O,id:D.length})),z.push({hole:F,x:h[F]+L.reduce((j,B)=>j+B[0],0)/L.length,y:M+.1,z:L.reduce((j,B)=>j+B[1],0)/L.length,t:O}))}}}const b=o.swarm(D.length,H.atom(12180735,.35)),N=o.swarm(D.length,H.atom(2085298,.9)),R=o.swarm(z.length,o.light(16751164,3.2)),m=o.swarm(z.length,o.trail(16742942,1.5),"tail"),x=o.swarm(z.length,o.light(16756833,.8,{transparent:!0,opacity:.3,blending:ze,depthWrite:!1})),l=o.lamp(16751178,5),T=Array.from({length:9},(d,M)=>({x:M?(M-4.5)*1.75+(I(M)-.5):0,y:M?4.3+I(M,1)*1.3:4.35,z:M?-1.2-I(M,2)*3.5:.2,t:M?1.2+I(M,3)*1.8:1.9})),c=o.swarm(T.length,H.atom(4871528,.5)),C=o.swarm(T.length*4,H.atom(2085298,.9)),f=o.swarm(T.length*4,H.steel(),"rod"),n=o.swarm(1,o.light(16751164,3)),P=o.puff(16747054,0,0,0,1.6,1.6,0),v=[[.94,.33,0],[-.94,.33,0],[0,-.33,.94],[0,.6,-.8]],U=Array.from({length:7},(d,M)=>o.puff(M%2?9067775:11561983,(M-3)*2.6,6+I(M)*1.1,-3-I(M,1)*3,9,4.6,.3));return{group:o.group,sky:{top:"#3a2470",mid:"#1d1838",low:"#0e1018",glow:"#8b5cff"},fog:[11,26],key:14273791,fill:9403391,shots:[[0,[0,3.5,0],8.2,.16,.06],[4.2,[0,3.2,0],7.6,.08,.08],[5.9,[0,2.15,-.1],4.6,.12,.42],[9.4,[0,1.95,-.1],4.2,-.06,.4],[11,[0,1.5,0],8.6,-.1,.17],[15,[0,1.35,0],8,.02,.15]],tags:[{text:"가스",at:[0,4.75,.2],from:0,to:1.9,line:1},{text:"반응 입자",at:[1.55,4.55,.4],from:2.6,to:5},{text:"이온",at:[-1.15,4,.3],from:2.9,to:5},{text:"감광막",at:[-1.15,e+.25,.1],from:6,to:9.6},{text:"산화막",at:[0,1,.1],from:6,to:9.6},{text:"감광막 · 남아요",at:[1.55,e+.25,.1],from:10.8,to:15},{text:"구멍이 생겨요",at:[0,.95,.1],from:12.6,to:15},{text:"실리콘",at:[1.55,-.45,.1],from:12.6,to:15}],step(d){let M=0;const V=[0,0,0];z.forEach((g,O)=>{d>g.t&&(V[g.hole]+=1/4);const L=ie((d-(g.t-.42))/.42),j=L>0&&L<1,B=g.y+4.6,G=Z(B,g.y,L*L*.4+L*.6);R.set(O,g.x,G,g.z,j?.075:0),m.set(O,g.x,G,g.z,j?.065:0,1.9);const Q=(d-g.t)/.34;if(x.set(O,g.x,g.y,g.z,Q>0&&Q<1?.08+.3*Math.sqrt(Q)*(1-Q)*2:0),g.hole===1&&Q>-.2&&Q<1.4){const Y=Q<0?0:Math.exp(-Q*2.6);Y>M&&(M=Y,l.position.set(g.x,g.y+.35,g.z+.3))}}),l.intensity=4.5*M,R.done(),m.done(),x.done();const F=e/r;p.forEach((g,O)=>{const[L,j]=u[O],B=j===0?h.indexOf(L):-1,G=B>=0?V[B]:r*A(d,5.4,14.4),Q=B>=0?e-(Math.floor(G+1e-6)+.66)*F-.34*F*(G%1):e-G*F;g.visible=Q>.01,g.scale.y=Math.max(.01,Q)});for(const g of D){const O=ie((d-g.t)/1.5),L=O>0,j=g.x+(I(g.id)-.5)*2.6*O*O+.16*Math.sin(O*7+g.id),B=g.y+(4.6+1.6*I(g.id,6))*O*(.5+.5*O),G=g.z+(.2+.7*I(g.id,1))*O,Q=g.t>10&&I(g.id,7)>.42,Y=O>=1?0:1-A(O,Q?.02:.72,Q?.16:1),J=V[g.hole]>=Math.round((e-g.y)/F-.4)-.02||L;b.set(g.id,L?j:g.x,L?B:g.y,L?G:g.z,J?.155*Y*(1-.35*O):0);const ae=g.t<10,re=ae?Math.max(3.4,g.t-1.1-I(g.id,2)*1.2):g.t-.3,te=ie((d-re)/(ae?1.1:.25)),K=g.id*2.4,ne=g.x+.06*Math.cos(K),me=g.y+.19,de=g.z+.06*Math.sin(K);N.set(g.id,L?j+.14*Math.cos(K+d*5):Z(g.x+(I(g.id,3)-.5)*1.1,ne,A(te,0,1)),L?B+.14*Math.sin(K+d*5):Z(g.y+2.1+I(g.id,4),me,A(te,0,1)),L?G:Z(g.z*.6,de,A(te,0,1)),te>0?.095*Y*Math.min(1,te*5):0)}b.done(),N.done(),T.forEach((g,O)=>{const L=A(d,g.t,g.t+1.1),j=O?.8:1.15,B=1-A(d,4.6,5.5),G=g.x+.1*Math.sin(d*.9+O*2),Q=g.y+.08*Math.cos(d*1.1+O);c.set(O,G,Q,g.z,.24*j*B),v.forEach((Y,J)=>{const ae=d*.5+O,re=Math.cos(ae),te=Math.sin(ae),K=j*(.44+L*(.85+.4*I(O,5+J))),ne=Y[0]*re+Y[2]*te,me=Y[2]*re-Y[0]*te,de=G+ne*K,Se=Q+Y[1]*K-L*.35*I(O,9+J),be=g.z+me*K;C.set(4*O+J,de,Se,be,.17*j*B),f.link(4*O+J,G,Q,g.z,de,Se,be,L<.12?.045*j*B:0)})}),c.done(),C.done(),f.done();const W=A(d,2.5,3.1)*(1-A(d,4.7,5.2)),q=3.65+.06*Math.sin(d*3)-2.2*A(d,4.5,5.2);n.set(0,-.75,q,.45,.15*W),P.position.set(-.75,q,.45),P.material.opacity=(.85+.1*Math.sin(d*9))*W,n.done(),U.forEach((g,O)=>{g.position.x=(O-3)*2.6+.6*Math.sin(d*.35+O*1.7),g.material.opacity=(.24+.1*Math.sin(d*.9+O*2.1))*A(d,.2,1.6)})}}}function Vi(){const o=pe(),e=17,t=14,i=3.1,a=1.25,s=1.5,r=5,h=H.copper(),u=H.oxide();o.put(new ce(2*e,8,t),H.silicon(),0,-4.5,-t/2),o.block(0,-.5,-t/2,2*e,.56,t,u,.01);for(let v=-r;v<=r;v++)o.block(v*i,.05,-t/2,a+.02,s-.056,t-.01,h,.01),o.block((v+.5)*i,0,-t/2,i-a,s,t,u,.035);const y=v=>(((v+i/2)%i+i)%i-i/2)/.62,w=v=>.98-.46*Math.exp(-(y(v)*y(v)))+.03*Math.sin(v*3.1),_=(v,U)=>{const d=new wt,M=U+1,V=new Float32Array(M*4*3),F=new Float32Array(M*4*3),W=new Float32Array(M*4*2),q=[];for(let L=0;L<U;L++)for(const j of[0,2]){const B=j*M+L,G=B+M;q.push(B,B+1,G,B+1,G+1,G)}d.setIndex(q),d.setAttribute("position",new He(V,3)),d.setAttribute("normal",new He(F,3)),d.setAttribute("uv",new He(W,2));const g=o.put(d,v);return g.frustumCulled=!1,{mesh:g,shape:(L,j)=>{for(let B=0;B<=U;B++){const G=(B/U-.5)*2*11,Q=L(G),Y=j(G),J=(j(G+.02)-j(G-.02))/.04,ae=Math.hypot(J,1),re=[Q,Y,Y,Y],te=[0,0,0,-t];for(let K=0;K<4;K++){const ne=K*M+B;V.set([G,re[K],te[K]],ne*3),F.set(K<2?[0,0,1]:[-J/ae,1/ae,0],ne*3),W.set([G,K<2?re[K]:te[K]],ne*2)}}for(const B of["position","normal","uv"])d.attributes[B].needsUpdate=!0}}},E=_(h,260),S=_(X(5821366,{transparent:!0,opacity:.85,roughness:.4,rim:.4,rimColor:10481884,flat:!0}),260),p=_(X(9428223,{transparent:!0,opacity:.22,roughness:.1,rim:.3,rimColor:13496575,flat:!0,depthWrite:!1}),200);p.mesh.castShadow=!1,S.mesh.castShadow=!1;const D=X(14867661,{roughness:1,flat:!0}),z=o.block(0,0,-t/2,24,1.5,t,D,.04),k=150,b=o.swarm(k,D,"plain"),N=o.swarm(54,o.light(10854031,.8)),R=46,m=o.swarm(R,H.atom(14673650,.25)),x=o.swarm(R,H.copper(),"plain"),l=v=>Z(Z(1.02,.66,A(v,5.6,9.6)),-.02,A(v,9.6,12.3)),T=v=>{const U=l(v);return d=>s-.02+Math.max(0,Math.min(w(d),U)+.02)},c=v=>A(v,4.9,6)*(1-A(v,11.6,12.2)),C=v=>Math.max(0,v-3.4)*1.15,f=(v,U)=>{const d=((I(v,7)*18+C(U)*.6)%18+18)%18-9;return[d,T(U)(d)+.075*c(U)+.13,-.02-I(v,8)*2.6]};let n=0,P=9;for(let v=0;v<R;v++){const U=f(v,8.4),d=Math.abs(U[0]-1.4)+-U[2]*.8;d<P&&([n,P]=[v,d])}return{group:o.group,sky:{top:"#54708c",mid:"#2a3a4c",low:"#121a23",glow:"#b5dcff"},fog:[12,26],key:15988991,fill:12573183,shots:[[0,[0,1.4,0],8.6,.26,.2],[4.3,[0,1.6,0],8,.16,.14],[6,[i/2,2.15,0],4.6,.08,.045],[9.3,[i/2,2,0],4.4,-.04,.045],[11.4,[0,1.5,0],8,-.12,.12],[13.2,[0,1.1,-.4],8.4,-.2,.34],[15,[0,1.1,-.4],8,-.12,.36]],tags:[{text:"넘친 구리",at:[i/2,s+.55,.1],from:.4,to:4.6},{text:"홈",at:[0,.75,.1],from:.4,to:4.6},{text:"패드",at:[i/2+1.3,2.95,.1],from:6,to:9.8},{text:"하얀 알갱이",at:v=>{const U=f(n,v);return[U[0],U[1]+.13,U[2]]},from:7.3,to:9.5,line:1},{text:"무르게 변한 겉",at:v=>[i/2+.75,T(v)(i/2+.75)+.02,.02],from:6,to:9.8,line:-1},{text:"구리 선",at:[0,.8,.1],from:13,to:15},{text:"절연막",at:[i/2,.8,.1],from:13,to:15}],step(v){const U=l(v),d=T(v),M=s+Math.max(0,Math.min(1,U)),V=A(v,4.2,5.4)*(1-A(v,12.4,13.6)),F=Z(7.5,M+.33,V),W=C(v),q=c(v);E.shape(()=>s-.03,d),E.mesh.visible=U>0,S.mesh.visible=q>.02&&U>.01,S.mesh.visible&&S.shape(d,g=>d(g)+.075*q),p.mesh.visible=V>.9,p.mesh.visible&&p.shape(g=>d(g)+.075*q,()=>F),z.visible=V>.01,b.o.visible=N.o.visible=z.visible,z.position.y=F+.75;for(let g=0;g<k;g++){const O=((I(g)*20+W)%20+20)%20-10;b.set(g,O,F+.06,-.55-I(g,1)*5,.34+.12*I(g,2),.15+.1*I(g,3))}b.done();for(let g=0;g<54;g++){const O=((I(g,4)*20+W)%20+20)%20-10;N.set(g,O,F+.3+I(g,5)*.95,-.055*(.9+.1),.06+.1*I(g,6))}N.done();for(let g=0;g<R;g++){const[O,L,j]=f(g,v),B=A(v,5,5.6)*(1-A(v,12.2,12.8)),G=w(O)>=U&&U>0?1:0;m.set(g,O,L,j,.13*B);const Q=W*5+g;x.set(g,O+.15*Math.cos(Q),L+.15*Math.sin(Q),j+.05,.055*B*G)}m.done(),x.done()}}}function rt(o,e,t){const a=document.createElement("canvas");a.width=a.height=1024;const s=a.getContext("2d");s.fillStyle=o,s.fillRect(0,0,1024,1024);let r=11;const h=()=>(r=r*16807%2147483647)/2147483647;for(let y=0;y<46;y++){const w=Math.floor(h()*15)*64+8,_=Math.floor(h()*15)*64+8,E=(1+Math.floor(h()*3))*64-16,S=(1+Math.floor(h()*3))*64-16;if(s.strokeStyle=e,s.lineWidth=2,s.globalAlpha=.55,h()<.5)for(let p=6;p<S;p+=9)s.beginPath(),s.moveTo(w,_+p),s.lineTo(w+E,_+p),s.stroke();else for(let p=6;p<E;p+=9)s.beginPath(),s.moveTo(w+p,_),s.lineTo(w+p,_+S),s.stroke();s.globalAlpha=.9,s.strokeStyle=t,s.strokeRect(w-4,_-4,E+8,S+8)}const u=new Qe(a);return u.colorSpace=yt,u.anisotropy=8,u}function Bi(){const o=pe(),e=7.4,t=1.35,i=()=>{const m=X(16777215,{metalness:.3,roughness:.55,flat:!0});return m.map=rt("#243347","#56749a","#3c5474"),m.emissive.set(0),m},a=[i(),i()];o.put(new ce(40,8,16),H.silicon(),3,-4.16,-4);for(const m of[-2,-1,0,1,2])for(const x of[0,1]){const l=x===0&&(m===0||m===1)?a[m]:void 0;o.block(m*e,-.2,-.9-x*5.6,6.7,.2,5,l??(a[2]??=i()),.04)}const s=X(13884389,{metalness:.5,roughness:.42}),r=m=>{const x=X(16762995,{metalness:.85,roughness:.3,flat:!0});return x.emissive.set(m?16726830:16751164),x.emissiveIntensity=0,x},h=[r(0),r(1)],u=-2.2,y=.35;[0,e].forEach((m,x)=>{for(const l of[-1,1])o.block(m+l*t,0,y,.95,.07,.95,s,.03),o.block(m+l*t,0,(y+u)/2-.2,.13,.05,y-u-.4,h[x],.02);if(!x)o.block(m,0,u,2*t+.13,.05,.13,h[0],.02);else for(const l of[-1,1])o.block(m+l*(t-.42),0,u,.97,.05,.13,h[1],.02)});const w=o.swarm(7,X(3745567,{roughness:1}),"plain"),_=o.lamp(16726830,4),E=o.puff(16730682,e,.1,u,1.6,1.6,0);for(let m=0;m<7;m++)w.set(m,e+(I(m)-.5)*.55,.02,u+(I(m,1)-.5)*.22,.05+.04*I(m,2),.03);w.done(),_.position.set(e,.7,u+.3);const S=H.steel(),p=[-1,1].map(m=>{const x=new ke,l=[.035,.055,.1,.13,.13].map((c,C)=>new $(c,[0,.16,1,2,9][C])),T=new se(new ni([new $(0,0),...l],28),S);return T.castShadow=!0,T.rotation.set(.2,0,-m*.42),x.add(T),o.group.add(x),x}),D=9,z=o.swarm(D,o.light(16751164,3)),k=o.swarm(D,o.light(3535040,2.2)),b=[o.lamp(16751164,3.2),o.lamp(3535040,3.2)],N=m=>[[m-t-1.9,4.3,y+.85],[m-t,.16,y],[m-t,.13,u],[m+t,.13,u],[m+t,.16,y],[m+t+1.9,4.3,y+.85]],R=(m,x)=>{const l=m.slice(1).map((c,C)=>Math.hypot(...c.map((f,n)=>f-m[C][n])));let T=ie(x)*l.reduce((c,C)=>c+C,0);for(let c=0;c<l.length;c++){if(T<=l[c])return m[c].map((C,f)=>Z(C,m[c+1][f],T/l[c]));T-=l[c]}return m[m.length-1]};return{group:o.group,sky:{top:"#2b4a6b",mid:"#172534",low:"#0c1219",glow:"#7fc0ff"},fog:[13,28],key:15398143,fill:9421567,shots:[[0,[-.3,1,0],8,.3,.36],[3,[-1,.5,.2],4.6,.24,.3],[4.6,[-1,.5,.2],4.4,.18,.3],[6.3,[0,.7,-.6],7.4,.06,.56],[9.6,[0,.7,-.6],7.2,-.06,.56],[11.2,[e,.7,-.7],7.4,.08,.58],[15,[e,.5,-1],6,-.02,.6]],tags:[{text:"바늘",at:[-t-.9,1.1,.7],from:1.6,to:4.8},{text:"금속 패드",at:[-t+.2,.1,y+.75],from:1.6,to:4.8},{text:"신호",at:[-t-.75,1,.6],from:6,to:9.6},{text:"회로",at:[0,.2,u-.45],from:6,to:9.6},{text:"답",at:[t+.75,1,.6],from:6.6,to:9.6},{text:"끊긴 곳",at:[e,.25,u-.5],from:12.2,to:15},{text:"답이 없어요",at:[e+t+.3,1.1,.5],from:12.8,to:15}],step(m){const x=A(m,9.9,11.2),l=e*x,T=1.5*(1-A(m,.8,3)+A(m,9.5,10.1)-A(m,10.9,11.7)),c=.09*(A(m,2.9,3.4)-A(m,9.5,10)+A(m,11.6,11.9));p.forEach((U,d)=>U.position.set(l+(d?1:-1)*(t-c),.07+Math.max(0,T),y));const C=N(l),f=A(m,5,5.4)*(1-A(m,9.2,9.6)),n=A(m,11.8,12.2),P=[];for(let U=0;U<D;U++){const d=(((m-5)*.28+U/D)%1+1)%1,M=R(C,d),V=f>.5||n>.5&&d<.462,F=V?.085:0;z.set(U,...M,d<.5?F:0),k.set(U,...M,d>=.5&&f>.5?F:0),V&&d>.24&&d<.76&&P.push([d,M])}z.done(),k.done(),b.forEach((U,d)=>{const M=P.find(([V])=>d?V>=.5:V<.5);U.intensity=M?1.3:0,M&&U.position.set(M[1][0],M[1][1]+.35,M[1][2])}),h[0].emissiveIntensity=.35*f,h[1].emissiveIntensity=0,a[0].emissive.set(2080634).multiplyScalar(.28*A(m,8.2,9.2)),a[1].emissive.set(14694444).multiplyScalar(.3*A(m,12.8,13.8));const v=n*(.55+.45*Math.sin(m*6));_.intensity=2*v,E.material.opacity=.8*v}}}function Gi(){const o=pe(),e=X(16777215,{roughness:.5,clearcoat:.3,clearcoatRoughness:.4,flat:!0});e.map=rt("#1d6b50","#2c8a69","#237a5b"),e.map.repeat.set(2,1.4),e.map.wrapS=e.map.wrapT=ye,o.block(0,-.7,-3,26,.7,13,e,.05);const t=H.gold(),i=4.6,a=3.4,s=.5,r=-.3,h=[-1.3,-.65,0,.65,1.3],u=3.5,y=i/2-.3;for(const l of[-1,1])h.forEach(T=>o.block(l*u,0,r+T,.85,.05,.36,t,.02));const w=X(16777215,{metalness:.4,roughness:.3,clearcoat:.6,clearcoatRoughness:.15,flat:!0});w.map=rt("#2c3d55","#6686ad","#465f80");const _=X(3884888,{metalness:.5,roughness:.28}),E=new ke,S=(l,T,c,C,f)=>{const n=new se(l,T);n.position.set(c,C,f),n.castShadow=n.receiveShadow=!0,E.add(n)};S(new ce(i,s,a),[_,_,w,_,_,_],0,s/2,0);for(const l of[-1,1])h.forEach(T=>S(new ce(.32,.03,.3),t,l*y,s+.015,T));o.group.add(E);const p=X(16754239,{roughness:.18,clearcoat:1,rim:.6,rimColor:16766362,transparent:!0,opacity:.94}),D=o.block(0,0,r,1,1,1,p,.3),z=new ke,k=new se(new Ie(.75,1.05,.55,40),X(2304047,{roughness:.7})),b=new se(new Ie(.5,.5,8,40),H.steel());k.position.y=.275,b.position.y=4.5,k.castShadow=b.castShadow=!0,z.add(k,b),o.group.add(z);const N=.13,R=o.swarm(10,t),m=[-1,1].flatMap((l,T)=>h.map((c,C)=>{const f=N+s+.06,n=new li([new oe(l*y,f,r+c),new oe(l*(y+.06),f+.62,r+c),new oe(l*(y+.75),f+.62,r+c),new oe(l*(u-.05),.07,r+c)]),P=new ci(n,56,.036,12);return o.put(P,t),{g:P,e:l,z:c,y:f,all:P.index.count,t:10.6+C*.62+T*.3}})),x=o.swarm(2,o.light(16773577,2.4));return{group:o.group,sky:{top:"#66788c",mid:"#323e4b",low:"#151b22",glow:"#ffe3ba"},fog:[13,28],key:16774890,fill:13623541,shots:[[0,[0,1.3,0],9.4,.42,.3],[4.3,[0,.9,0],8.6,.34,.28],[6,[1.7,.35,1.2],4,.42,.14],[9.2,[1.7,.3,1.2],3.8,.3,.14],[11,[.9,.5,0],7.4,.34,.44],[15,[.7,.4,0],7,.16,.46]],tags:[{text:"칩",at:l=>[-1.3,Z(3.1,.6,A(l,.8,4.4)),1.5],from:.6,to:4.8},{text:"기판",at:[2.5,.05,1.5],from:.6,to:4.8},{text:"접착층",at:[2.3,.05,1.5],from:6,to:9.6,line:-1},{text:"가는 금속 선",at:[2.95,1.5,.2],from:11.4,to:15}],step(l){const T=A(l,.6,4.6),c=A(l,5.6,8.4),C=Z(.3,N,c),f=Z(2.9,.01,T),n=Z(-.7,0,A(l,.4,2.8));D.scale.set(Z(i-.25,i+.34,c),C,Z(a-.25,a+.34,c)),D.position.set(n,f+C/2,r),p.emissive.set(16738842),p.emissiveIntensity=.55*A(l,7,8.6)*(1-A(l,9.6,11)),E.position.set(n,f+C,r),z.position.set(n,f+C+s+7*A(l,9.2,10.6),r),z.visible=l<10.6;let P=0;for(m.forEach((v,U)=>{const d=ie((l-v.t)/.75);if(v.g.setDrawRange(0,Math.floor(v.all/72*d)*72),R.set(U,v.e*y,v.y,r+v.z,d>0?.085:0,.06),d>0&&d<1&&P<2){const M=v.g.parameters.path.getPointAt(d);x.set(P++,M.x,M.y,M.z,.06)}});P<2;)x.set(P++,0,0,0,0);x.done(),R.done()}}}const ji=[Ii,ki,Fi,Li,Oi,Vi,Bi,Gi],nt=84,Hi=o=>o*o*o*(o*(o*6-15)+10);function Wi(o,e){let t=0;for(;t<o.length-2&&e>o[t+1][0];)t++;const i=o[t],a=o[t+1],s=Hi(ie((e-i[0])/(a[0]-i[0])));return{at:i[1].map((r,h)=>Z(r,a[1][h],s)),far:Z(i[2],a[2],s),turn:Z(i[3],a[3],s),down:Z(i[4],a[4],s)}}function Qi(o,e,t,i,a,s){const r=Wi(e,t),h=i/a,u=r.far*Math.max(1,Math.min(2.1,.97/h))*(a/(a-s-nt))*.72;return o.aspect=h,o.position.set(r.at[0]+u*Math.sin(r.turn)*Math.cos(r.down),r.at[1]+u*Math.sin(r.down),r.at[2]+u*Math.cos(r.turn)*Math.cos(r.down)),o.lookAt(...r.at),o.setViewOffset(i,a,0,(nt-s)/2,i,a),o.updateProjectionMatrix(),o.updateMatrixWorld(),Math.max(0,u-r.far)}function Ki(o,e,t,i,a,s,r){return[Math.max(i+8,Math.min(a-i-8,o)),Math.max(r+4,Math.min(s-nt-16,e-46*t))]}function Zi(o){const e=new Tt,t=new se(new ce(20,20,20),new We({color:2238520,side:pi}));e.add(t);const i=(r,h,u,y,w,_,E=16777215)=>{const S=new se(new vi(y,w),new We({color:new ee(E).multiplyScalar(_),side:ht}));S.position.set(r,h,u),S.lookAt(0,0,0),e.add(S)};i(0,9,2,12,7,5),i(-9,3,4,3,9,4,14674175),i(9,2,3,2,10,3,16771542),i(0,2,9.5,14,1.2,1.6),i(0,4,-9,16,4,1.4,13227263);const a=new mi(o),s=a.fromScene(e,.03).texture;return a.dispose(),s}function qi(o){const e=document.createElement("canvas");e.width=512,e.height=512;const t=e.getContext("2d"),i=t.createLinearGradient(0,0,0,512);if(i.addColorStop(0,o.top),i.addColorStop(.5,o.mid),i.addColorStop(1,o.low),t.fillStyle=i,t.fillRect(0,0,512,512),o.glow){const s=t.createRadialGradient(256,130,0,256,130,330);s.addColorStop(0,o.glow+"88"),s.addColorStop(.5,o.glow+"2c"),s.addColorStop(1,o.glow+"00"),t.fillStyle=s,t.fillRect(0,0,512,512)}const a=new Qe(e);return a.colorSpace=yt,a}function $i(o){let e;try{e=new hi({canvas:o,antialias:!1,powerPreference:"high-performance"})}catch{return null}e.shadowMap.enabled=!0,e.shadowMap.type=ui,e.toneMapping=bt,e.toneMappingExposure=1.12;const t=new Tt,i=new fi(36,1,.1,80);t.environment=Zi(e),t.environmentIntensity=.75;const a=new di(16777215,1119260,.7),s=new gt(16777215,2.6),r=new gt(16777215,.8);s.position.set(-4.5,10,7),s.castShadow=!0,s.shadow.mapSize.set(2048,2048),s.shadow.radius=4,s.shadow.bias=-4e-4,s.shadow.normalBias=.02,Object.assign(s.shadow.camera,{left:-9,right:9,top:9,bottom:-7,near:1,far:30}),r.position.set(3.5,13,-7),t.add(a,s,r);const h=new ve(4,4,{type:xe,samples:4}),u=new Ti(e,h),y=new Pi(t,i),w=new he(t,i,4,4),_=new Te(new $(4,4),.42,.5,1.15);w.updateGtaoMaterial({radius:.5,distanceExponent:1.4,thickness:1,scale:1.25,samples:12}),w.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12});const E=w;E._overrideVisibility=()=>t.traverse(x=>{!x.userData.air||!x.visible||(x.visible=!1,E._visibilityCache.push(x))}),u.addPass(y),u.addPass(w),u.addPass(_),u.addPass(new Ai);const S=new Map,p=x=>{let l=S.get(x);if(!l){const T=ji[x]();S.set(x,l={w:T,bg:qi(T.sky)})}return l};let D=-1,z="",k=0,b=0,N=0;const R=new oe,m=x=>{const{w:l,bg:T}=p(x);D>=0&&t.remove(p(D).w.group),t.add(l.group),t.background=T,t.fog=new gi(l.sky.mid,...l.fog),s.color.set(l.key),r.color.set(l.fill),a.color.set(l.fill).lerp(new ee(16777215),.45),D=x,b=0};return{tags:x=>p(x).w.tags,warm(x){if(D===x)return Promise.resolve();m(x),p(x).w.step(0),e.setRenderTarget(h);const l=e.compileAsync(t,i);return e.setRenderTarget(null),l},draw(x,l,T,c,C){const f=p(x).w;D!==x&&m(x);const n=performance.now(),P=n-N;N=n,P<120&&(b=P>25?b+1:Math.max(0,b-.5)),b>24&&k<3&&(k++,b=0,z="");const v=T+"x"+c;if(v!==z){z=v;const M=Math.min(devicePixelRatio||1,k>1?1:1.75,Math.sqrt((k?2e6:3e6)/(T*c)));e.setPixelRatio(M),e.setSize(T,c,!1),u.setPixelRatio(M),u.setSize(T,c),w.enabled=k<1,_.enabled=k<3}f.step(l);const U=Qi(i,f.shots,l,T,c,C),d=t.fog;return d.near=f.fog[0]+U,d.far=f.fog[1]+U,u.render(),f.tags.map(M=>(R.set(...typeof M.at=="function"?M.at(l):M.at).project(i),{x:(R.x+1)/2*T,y:(1-R.y)/2*c,on:l>=M.from&&l<M.to}))},dispose(){S.forEach(({w:x,bg:l})=>{l.dispose(),x.group.traverse(T=>{const c=T;c.geometry&&!zi.has(c.geometry)&&c.geometry.dispose(),c.material&&[c.material].flat().forEach(C=>C.dispose())})}),t.environment?.dispose(),u.dispose(),h.dispose(),e.dispose(),e.forceContextLoss()}}}export{Wi as aim,Qi as frame,$i as microStage,Ki as place};

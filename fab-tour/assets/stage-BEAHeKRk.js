import{W as Ft,P as kt}from"./three.module-B0TPbOr4.js";import{x as se,O as Ot,Z as wt,ay as ut,i as le,a3 as ue,a as J,W as xe,a2 as Me,be as fe,fH as Lt,h as ee,V as oe,M as He,D as St,a$ as be,eH as Vt,aM as Oe,aZ as Le,aU as dt,aV as pt,w as Bt,p as Gt,aD as jt,aF as Ht,r as mt,j as Wt,U as Qt,ch as Ie,ab as Qe,o as Zt,e as qt,az as Xt,cs as Yt,cr as Kt,cq as $t,A as yt,cp as Jt,co as ei,cn as ti,al as lt,n as Fe,a6 as ke,eJ as ii,fi as ct,eW as oi,_ as We,eY as si,fu as ai,fv as ri,J as ni,dG as st,af as Ze,aa as ht,m as ce,fj as li,ee as ci,a0 as hi,fO as fi,f as Tt,b as ui,S as bt,P as di,dS as pi,ae as gt,K as mi,dJ as gi,t as vi}from"./three.core-DR5Xd5t3.js";import{R as xi}from"./RoundedBoxGeometry-5ZTPCD6g.js";const we={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};class Se{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}}const Mi=new Ot(-1,1,1,-1,0,1);class wi extends wt{constructor(){super(),this.setAttribute("position",new ut([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new ut([0,2,0,0,2,0],2))}}const Si=new wi;class qe{constructor(e){this._mesh=new se(Si,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,Mi)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}}class yi extends Se{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof le?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=ue.clone(e.uniforms),this.material=new le({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new qe(this.material)}render(e,t,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}class vt extends Se{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,i){const a=e.getContext(),s=e.state;s.buffers.color.setMask(!1),s.buffers.depth.setMask(!1),s.buffers.color.setLocked(!0),s.buffers.depth.setLocked(!0);let r,h;this.inverse?(r=0,h=1):(r=1,h=0),s.buffers.stencil.setTest(!0),s.buffers.stencil.setOp(a.REPLACE,a.REPLACE,a.REPLACE),s.buffers.stencil.setFunc(a.ALWAYS,r,4294967295),s.buffers.stencil.setClear(h),s.buffers.stencil.setLocked(!0),e.setRenderTarget(i),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),s.buffers.color.setLocked(!1),s.buffers.depth.setLocked(!1),s.buffers.color.setMask(!0),s.buffers.depth.setMask(!0),s.buffers.stencil.setLocked(!1),s.buffers.stencil.setFunc(a.EQUAL,1,4294967295),s.buffers.stencil.setOp(a.KEEP,a.KEEP,a.KEEP),s.buffers.stencil.setLocked(!0)}}class Ti extends Se{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}}class bi{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){const i=e.getSize(new J);this._width=i.width,this._height=i.height,t=new xe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Me}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new yi(we),this.copyPass.material.blending=fe,this.timer=new Lt}swapBuffers(){const e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){const t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());const t=this.renderer.getRenderTarget();let i=!1;for(let a=0,s=this.passes.length;a<s;a++){const r=this.passes[a];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(a),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,i),r.needsSwap){if(i){const h=this.renderer.getContext(),u=this.renderer.state.buffers.stencil;u.setFunc(h.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),u.setFunc(h.EQUAL,1,4294967295)}this.swapBuffers()}vt!==void 0&&(r instanceof vt?i=!0:r instanceof Ti&&(i=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){const t=this.renderer.getSize(new J);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;const i=this._width*this._pixelRatio,a=this._height*this._pixelRatio;this.renderTarget1.setSize(i,a),this.renderTarget2.setSize(i,a);for(let s=0;s<this.passes.length;s++)this.passes[s].setSize(i,a)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}}class Pi extends Se{constructor(e,t,i=null,a=null,s=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=i,this.clearColor=a,this.clearAlpha=s,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new ee}render(e,t,i){const a=e.autoClear;e.autoClear=!1;let s,r;this.overrideMaterial!==null&&(r=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(s=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(s),this.overrideMaterial!==null&&(this.scene.overrideMaterial=r),e.autoClear=a}}const Ve={defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,DEPTH_SWIZZLING:"x",SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new He},cameraProjectionMatrixInverse:{value:new He},cameraWorldMatrix:{value:new He},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new oe(-1,-1,-1)},sceneBoxMax:{value:new oe(1,1,1)}},vertexShader:`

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
		}`},Be={defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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
		}`};function Ci(o=5){const e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=_i(e),i=t.length,a=new Uint8Array(i*4);for(let r=0;r<i;++r){const h=t[r],u=2*Math.PI*h/i,v=new oe(Math.cos(u),Math.sin(u),0).normalize();a[r*4]=(v.x*.5+.5)*255,a[r*4+1]=(v.y*.5+.5)*255,a[r*4+2]=127,a[r*4+3]=255}const s=new St(a,e,e);return s.wrapS=be,s.wrapT=be,s.needsUpdate=!0,s}function _i(o){const e=Math.floor(o)%2===0?Math.floor(o)+1:Math.floor(o),t=e*e,i=Array(t).fill(0);let a=Math.floor(e/2),s=e-1;for(let r=1;r<=t;){if(a===-1&&s===e?(s=e-2,a=0):(s===e&&(s=0),a<0&&(a=e-1)),i[a*e+s]!==0){s-=2,a++;continue}else i[a*e+s]=r++;s++,a--}return i}const Ge={defines:{SAMPLES:16,SAMPLE_VECTORS:Pt(16,2,1),NORMAL_VECTOR_TYPE:1,DEPTH_VALUE_SOURCE:0},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new J},cameraProjectionMatrixInverse:{value:new He},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function Pt(o,e,t){const i=Ei(o,e,t);let a="vec3[SAMPLES](";for(let s=0;s<o;s++){const r=i[s];a+=`vec3(${r.x}, ${r.y}, ${r.z})${s<o-1?",":")"}`}return a}function Ei(o,e,t){const i=[];for(let a=0;a<o;a++){const s=2*Math.PI*e*a/o,r=Math.pow(a/(o-1),t);i.push(new oe(Math.cos(s),Math.sin(s),r))}return i}class Di{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let i,a,s;const r=.5*(Math.sqrt(3)-1),h=(e+t)*r,u=Math.floor(e+h),v=Math.floor(t+h),S=(3-Math.sqrt(3))/6,T=(u+v)*S,_=u-T,M=v-T,d=e-_,D=t-M;let I,k;d>D?(I=1,k=0):(I=0,k=1);const y=d-I+S,N=D-k+S,R=d-1+2*S,p=D-1+2*S,E=u&255,l=v&255,x=this.perm[E+this.perm[l]]%12,c=this.perm[E+I+this.perm[l+k]]%12,w=this.perm[E+1+this.perm[l+1]]%12;let f=.5-d*d-D*D;f<0?i=0:(f*=f,i=f*f*this._dot(this.grad3[x],d,D));let n=.5-y*y-N*N;n<0?a=0:(n*=n,a=n*n*this._dot(this.grad3[c],y,N));let b=.5-R*R-p*p;return b<0?s=0:(b*=b,s=b*b*this._dot(this.grad3[w],R,p)),70*(i+a+s)}noise3d(e,t,i){let a,s,r,h;const v=(e+t+i)*.3333333333333333,S=Math.floor(e+v),T=Math.floor(t+v),_=Math.floor(i+v),M=1/6,d=(S+T+_)*M,D=S-d,I=T-d,k=_-d,y=e-D,N=t-I,R=i-k;let p,E,l,x,c,w;y>=N?N>=R?(p=1,E=0,l=0,x=1,c=1,w=0):y>=R?(p=1,E=0,l=0,x=1,c=0,w=1):(p=0,E=0,l=1,x=1,c=0,w=1):N<R?(p=0,E=0,l=1,x=0,c=1,w=1):y<R?(p=0,E=1,l=0,x=0,c=1,w=1):(p=0,E=1,l=0,x=1,c=1,w=0);const f=y-p+M,n=N-E+M,b=R-l+M,g=y-x+2*M,z=N-c+2*M,P=R-w+2*M,m=y-1+3*M,U=N-1+3*M,L=R-1+3*M,H=S&255,q=T&255,V=_&255,C=this.perm[H+this.perm[q+this.perm[V]]]%12,O=this.perm[H+p+this.perm[q+E+this.perm[V+l]]]%12,G=this.perm[H+x+this.perm[q+c+this.perm[V+w]]]%12,j=this.perm[H+1+this.perm[q+1+this.perm[V+1]]]%12;let B=.6-y*y-N*N-R*R;B<0?a=0:(B*=B,a=B*B*this._dot3(this.grad3[C],y,N,R));let X=.6-f*f-n*n-b*b;X<0?s=0:(X*=X,s=X*X*this._dot3(this.grad3[O],f,n,b));let Q=.6-g*g-z*z-P*P;Q<0?r=0:(Q*=Q,r=Q*Q*this._dot3(this.grad3[G],g,z,P));let K=.6-m*m-U*U-L*L;return K<0?h=0:(K*=K,h=K*K*this._dot3(this.grad3[j],m,U,L)),32*(a+s+r+h)}noise4d(e,t,i,a){const s=this.grad4,r=this.simplex,h=this.perm,u=(Math.sqrt(5)-1)/4,v=(5-Math.sqrt(5))/20;let S,T,_,M,d;const D=(e+t+i+a)*u,I=Math.floor(e+D),k=Math.floor(t+D),y=Math.floor(i+D),N=Math.floor(a+D),R=(I+k+y+N)*v,p=I-R,E=k-R,l=y-R,x=N-R,c=e-p,w=t-E,f=i-l,n=a-x,b=c>w?32:0,g=c>f?16:0,z=w>f?8:0,P=c>n?4:0,m=w>n?2:0,U=f>n?1:0,L=b+g+z+P+m+U,H=r[L][0]>=3?1:0,q=r[L][1]>=3?1:0,V=r[L][2]>=3?1:0,C=r[L][3]>=3?1:0,O=r[L][0]>=2?1:0,G=r[L][1]>=2?1:0,j=r[L][2]>=2?1:0,B=r[L][3]>=2?1:0,X=r[L][0]>=1?1:0,Q=r[L][1]>=1?1:0,K=r[L][2]>=1?1:0,ae=r[L][3]>=1?1:0,re=c-H+v,ne=w-q+v,$=f-V+v,te=n-C+v,me=c-O+2*v,ge=w-G+2*v,de=f-j+2*v,ye=n-B+2*v,Te=c-X+3*v,Xe=w-Q+3*v,Ye=f-K+3*v,Ke=n-ae+3*v,$e=c-1+4*v,Je=w-1+4*v,et=f-1+4*v,tt=n-1+4*v,Ce=I&255,_e=k&255,Ee=y&255,De=N&255,At=h[Ce+h[_e+h[Ee+h[De]]]]%32,Nt=h[Ce+H+h[_e+q+h[Ee+V+h[De+C]]]]%32,Ut=h[Ce+O+h[_e+G+h[Ee+j+h[De+B]]]]%32,zt=h[Ce+X+h[_e+Q+h[Ee+K+h[De+ae]]]]%32,It=h[Ce+1+h[_e+1+h[Ee+1+h[De+1]]]]%32;let Re=.6-c*c-w*w-f*f-n*n;Re<0?S=0:(Re*=Re,S=Re*Re*this._dot4(s[At],c,w,f,n));let Ae=.6-re*re-ne*ne-$*$-te*te;Ae<0?T=0:(Ae*=Ae,T=Ae*Ae*this._dot4(s[Nt],re,ne,$,te));let Ne=.6-me*me-ge*ge-de*de-ye*ye;Ne<0?_=0:(Ne*=Ne,_=Ne*Ne*this._dot4(s[Ut],me,ge,de,ye));let Ue=.6-Te*Te-Xe*Xe-Ye*Ye-Ke*Ke;Ue<0?M=0:(Ue*=Ue,M=Ue*Ue*this._dot4(s[zt],Te,Xe,Ye,Ke));let ze=.6-$e*$e-Je*Je-et*et-tt*tt;return ze<0?d=0:(ze*=ze,d=ze*ze*this._dot4(s[It],$e,Je,et,tt)),27*(S+T+_+M+d)}_dot(e,t,i){return e[0]*t+e[1]*i}_dot3(e,t,i,a){return e[0]*t+e[1]*i+e[2]*a}_dot4(e,t,i,a,s){return e[0]*t+e[1]*i+e[2]*a+e[3]*s}}class he extends Se{constructor(e,t,i=512,a=512,s,r,h){super(),this.width=i,this.height=a,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Ci(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new xe(this.width,this.height,{type:Me}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new le({defines:Object.assign({},Ve.defines),uniforms:ue.clone(Ve.uniforms),vertexShader:Ve.vertexShader,fragmentShader:Ve.fragmentShader,blending:fe,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Vt,this.normalMaterial.blending=fe,this.pdMaterial=new le({defines:Object.assign({},Ge.defines),uniforms:ue.clone(Ge.uniforms),vertexShader:Ge.vertexShader,fragmentShader:Ge.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new le({defines:Object.assign({},Be.defines),uniforms:ue.clone(Be.uniforms),vertexShader:Be.vertexShader,fragmentShader:Be.fragmentShader,blending:fe}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new le({uniforms:ue.clone(we.uniforms),vertexShader:we.vertexShader,fragmentShader:we.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:pt,blendDst:Le,blendEquation:Oe,blendSrcAlpha:dt,blendDstAlpha:Le,blendEquationAlpha:Oe}),this.blendMaterial=new le({uniforms:ue.clone(it.uniforms),vertexShader:it.vertexShader,fragmentShader:it.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Bt,blendSrc:pt,blendDst:Le,blendEquation:Oe,blendSrcAlpha:dt,blendDstAlpha:Le,blendEquationAlpha:Oe}),this._fsQuad=new qe(null),this._originalClearColor=new ee,this.setGBuffer(s?s.depthTexture:void 0,s?s.normalTexture:void 0),r!==void 0&&this.updateGtaoMaterial(r),h!==void 0&&this.updatePdMaterial(h)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){e!==void 0?(this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1):(this.depthTexture=new Gt,this.depthTexture.format=jt,this.depthTexture.type=Ht,this.normalRenderTarget=new xe(this.width,this.height,{minFilter:mt,magFilter:mt,type:Me,depthTexture:this.depthTexture}),this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0);const i=this.normalTexture?1:0,a=this.depthTexture===this.normalTexture?"w":"x";this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=i,this.gtaoMaterial.defines.DEPTH_SWIZZLING=a,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=i,this.pdMaterial.defines.DEPTH_SWIZZLING=a,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.normalRenderTarget.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=Pt(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,i){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case he.OUTPUT.Off:break;case he.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=fe,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=fe,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=fe,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalRenderTarget.texture,this.copyMaterial.blending=fe,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case he.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=i.texture,this.copyMaterial.blending=fe,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,i,a,s){e.getClearColor(this._originalClearColor);const r=e.getClearAlpha(),h=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,a!=null&&(e.setClearColor(a),e.setClearAlpha(s||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=h,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_renderOverride(e,t,i,a,s){e.getClearColor(this._originalClearColor);const r=e.getClearAlpha(),h=e.autoClear;e.setRenderTarget(i),e.autoClear=!1,a=t.clearColor||a,s=t.clearAlpha||s,a!=null&&(e.setClearColor(a),e.setClearAlpha(s||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=h,e.setClearColor(this._originalClearColor),e.setClearAlpha(r)}_overrideVisibility(){const e=this.scene,t=this._visibilityCache;e.traverse(function(i){(i.isPoints||i.isLine||i.isLine2)&&i.visible&&(i.visible=!1,t.push(i))})}_restoreVisibility(){const e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){const t=new Di,i=e*e*4,a=new Uint8Array(i);for(let r=0;r<e;r++)for(let h=0;h<e;h++){const u=r,v=h;a[(r*e+h)*4]=(t.noise(u,v)*.5+.5)*255,a[(r*e+h)*4+1]=(t.noise(u+e,v)*.5+.5)*255,a[(r*e+h)*4+2]=(t.noise(u,v+e)*.5+.5)*255,a[(r*e+h)*4+3]=(t.noise(u+e,v+e)*.5+.5)*255}const s=new St(a,e,e,Wt,Qt);return s.wrapS=be,s.wrapT=be,s.needsUpdate=!0,s}}he.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};const Ri={uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new ee(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};class Pe extends Se{constructor(e,t=1,i,a){super(),this.strength=t,this.radius=i,this.threshold=a,this.resolution=e!==void 0?new J(e.x,e.y):new J(256,256),this.clearColor=new ee(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);this.renderTargetBright=new xe(s,r,{type:Me}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let S=0;S<this.nMips;S++){const T=new xe(s,r,{type:Me});T.texture.name="UnrealBloomPass.h"+S,T.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(T);const _=new xe(s,r,{type:Me});_.texture.name="UnrealBloomPass.v"+S,_.texture.generateMipmaps=!1,this.renderTargetsVertical.push(_),s=Math.round(s/2),r=Math.round(r/2)}const h=Ri;this.highPassUniforms=ue.clone(h.uniforms),this.highPassUniforms.luminosityThreshold.value=a,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new le({uniforms:this.highPassUniforms,vertexShader:h.vertexShader,fragmentShader:h.fragmentShader}),this.separableBlurMaterials=[];const u=[6,10,14,18,22];s=Math.round(this.resolution.x/2),r=Math.round(this.resolution.y/2);for(let S=0;S<this.nMips;S++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(u[S])),this.separableBlurMaterials[S].uniforms.invSize.value=new J(1/s,1/r),s=Math.round(s/2),r=Math.round(r/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;const v=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=v,this.bloomTintColors=[new oe(1,1,1),new oe(1,1,1),new oe(1,1,1),new oe(1,1,1),new oe(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=ue.clone(we.uniforms),this.blendMaterial=new le({uniforms:this.copyUniforms,vertexShader:we.vertexShader,fragmentShader:we.fragmentShader,premultipliedAlpha:!0,blending:Ie,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new ee,this._oldClearAlpha=1,this._basic=new Qe,this._fsQuad=new qe(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let i=Math.round(e/2),a=Math.round(t/2);this.renderTargetBright.setSize(i,a);for(let s=0;s<this.nMips;s++)this.renderTargetsHorizontal[s].setSize(i,a),this.renderTargetsVertical[s].setSize(i,a),this.separableBlurMaterials[s].uniforms.invSize.value=new J(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2)}render(e,t,i,a,s){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();const r=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),s&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let h=this.renderTargetBright;for(let u=0;u<this.nMips;u++)this._fsQuad.material=this.separableBlurMaterials[u],this.separableBlurMaterials[u].uniforms.colorTexture.value=h.texture,this.separableBlurMaterials[u].uniforms.direction.value=Pe.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[u]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[u].uniforms.colorTexture.value=this.renderTargetsHorizontal[u].texture,this.separableBlurMaterials[u].uniforms.direction.value=Pe.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[u]),e.clear(),this._fsQuad.render(e),h=this.renderTargetsVertical[u];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,s&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(i),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=r}_getSeparableBlurMaterial(e){const t=[],i=e/3;for(let a=0;a<e;a++)t.push(.39894*Math.exp(-.5*a*a/(i*i))/i);return new le({defines:{KERNEL_RADIUS:e},uniforms:{colorTexture:{value:null},invSize:{value:new J(.5,.5)},direction:{value:new J(.5,.5)},gaussianCoefficients:{value:t}},vertexShader:`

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

				}`})}}Pe.BlurDirectionX=new J(1,0);Pe.BlurDirectionY=new J(0,1);const je={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};class Ai extends Se{constructor(){super(),this.isOutputPass=!0,this.uniforms=ue.clone(je.uniforms),this.material=new Zt({name:je.name,uniforms:this.uniforms,vertexShader:je.vertexShader,fragmentShader:je.fragmentShader}),this._fsQuad=new qe(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,i){this.uniforms.tDiffuse.value=i.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},qt.getTransfer(this._outputColorSpace)===Xt&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===Yt?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===Kt?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===$t?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===yt?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===Jt?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ei?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ti&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}}const ie=(o,e=0,t=1)=>Math.max(e,Math.min(t,o)),A=(o,e,t)=>{const i=ie((o-e)/(t-e));return i*i*(3-2*i)},Z=(o,e,t)=>o+(e-o)*t,xt=[.61803,.75488,.56984,.8191,.67104,.54971,.85667,.73391,.62877,.79237,.58813,.70711],F=(o,e=0)=>{const t=(o+1)*xt[e%xt.length]+e*.3719;return t-Math.floor(t)};let ve=null;const Ni=()=>{if(ve)return ve;const o=256,e=document.createElement("canvas");e.width=e.height=o;const t=e.getContext("2d"),i=t.createImageData(o,o);let a=7;const s=()=>(a=a*16807%2147483647)/2147483647,r=[32,8,2].map(h=>{const u=o/h,v=Float32Array.from({length:u*u},s);return(S,T)=>{const _=S/h,M=T/h,d=Math.floor(_),D=Math.floor(M),I=_-d,k=M-D,y=(N,R)=>v[R%u*u+N%u|0];return Z(Z(y(d,D),y(d+1,D),I),Z(y(d,D+1),y(d+1,D+1),I),k)}});for(let h=0;h<o;h++)for(let u=0;u<o;u++){const v=255*(.45*r[0](u,h)+.33*r[1](u,h)+.22*r[2](u,h)),S=4*(h*o+u);i.data[S]=i.data[S+1]=i.data[S+2]=v,i.data[S+3]=255}return t.putImageData(i,0,0),ve=new Ze(e),ve.wrapS=ve.wrapT=be,ve.repeat.set(.35,.35),ve};function Y(o,e={}){const{rim:t=0,rimColor:i=16777215,flat:a=!1,...s}=e,r=new ii({color:o,roughness:.35,metalness:0,...a?{}:{bumpMap:Ni(),bumpScale:.6},...s});if(t){const h=new ee(i);r.onBeforeCompile=u=>{u.uniforms.rimC={value:h},u.uniforms.rimK={value:t},u.fragmentShader=u.fragmentShader.replace("#include <common>",`#include <common>
uniform vec3 rimC; uniform float rimK;`).replace("#include <opaque_fragment>",`outgoingLight += rimC * rimK * pow(1.0 - saturate(dot(normalize(normal), normalize(vViewPosition))), 2.6);
#include <opaque_fragment>`)},r.customProgramCacheKey=()=>"rim"}return r}const W={silicon:()=>Y(6714764,{metalness:.45,roughness:.36,rim:.18,rimColor:10466520}),oxide:()=>Y(10470374,{roughness:.16,clearcoat:.7,clearcoatRoughness:.2,rim:.5,rimColor:12574975}),resist:()=>Y(13711455,{roughness:.28,clearcoat:.7,clearcoatRoughness:.2,rim:.5,rimColor:16748462,flat:!0}),copper:()=>Y(15237695,{metalness:.55,roughness:.32,rim:.25,rimColor:16762010}),gold:()=>Y(16762460,{metalness:.9,roughness:.28,flat:!0}),steel:()=>Y(13226718,{metalness:.8,roughness:.3,flat:!0,rim:.25,rimColor:15134459}),atom:(o,e=.5)=>Y(o,{roughness:.24,clearcoat:.8,clearcoatRoughness:.18,rim:e,rimColor:o,flat:!0})},Ct=new lt(1,24,16),_t=new lt(1,14,10),Et=new Fe(1,1,1,10,1,!0),Dt=(()=>{const o=new Fe(.12,1,1,12,1,!0),e=o.attributes.position,t=new Float32Array(e.count*3);for(let i=0;i<e.count;i++){const a=e.getY(i)<0?1:0;t.set([a,a,a],i*3)}return o.setAttribute("color",new We(t,3)),o.translate(0,.5,0),o})();function pe(){const o=new ke,e=(S,T,_=0,M=0,d=0)=>{const D=new se(S,T);return D.position.set(_,M,d),D.castShadow=D.receiveShadow=!0,o.add(D),D},t=(S,T,_,M,d,D,I,k=.05)=>e(new xi(M,d,D,3,Math.min(k,d/2.1,M/2.1)),I,S,T+d/2,_),i=(S,T,_,M=0,d=0)=>{const D=new st(S,{depth:T,bevelEnabled:d>0,bevelSize:d,bevelThickness:d,bevelSegments:3,curveSegments:40});return D.translate(0,0,M-T),e(D,_)},a=(S,T,_,M,d=.05)=>{const D=new st(S,{depth:_-2*d,bevelEnabled:d>0,bevelSize:d,bevelOffset:-d,bevelThickness:d,bevelSegments:4,curveSegments:48});return D.translate(0,0,d),D.rotateX(-Math.PI/2),e(D,M,0,T,0)},s=(S,T,_="fine")=>{const M=new ni({fine:Ct,plain:_t,rod:Et,tail:Dt}[_],T,S),d=M.instanceMatrix.array;M.frustumCulled=!1;const D=_==="tail"||T.isMeshBasicMaterial;M.castShadow=M.receiveShadow=!D,M.userData.air=D,d.fill(0);for(let k=0;k<S;k++)d[16*k+15]=1;o.add(M);const I=new ee;return{o:M,set(k,y,N,R,p,E=p){const l=16*k;d[l]=d[l+10]=p,d[l+5]=p?E:0,d[l+1]=d[l+2]=d[l+4]=d[l+6]=d[l+8]=d[l+9]=0,d[l+12]=y,d[l+13]=N,d[l+14]=R},link(k,y,N,R,p,E,l,x){const c=16*k,w=p-y,f=E-N,n=l-R,b=Math.hypot(w,f,n)||1e-6,g=Math.hypot(w,n),z=g>1e-4?n/g:1,P=g>1e-4?-w/g:0,m=(0*n-P*f)/b,U=(P*w-z*n)/b,L=(z*f-0*w)/b;d[c]=z*x,d[c+1]=0,d[c+2]=P*x,d[c+4]=x?w:0,d[c+5]=x?f:0,d[c+6]=x?n:0,d[c+8]=m*x,d[c+9]=U*x,d[c+10]=L*x,d[c+12]=(y+p)/2,d[c+13]=(N+E)/2,d[c+14]=(R+l)/2},tint(k,y,N=1){M.setColorAt(k,I.copy(y).multiplyScalar(N))},done(){M.instanceMatrix.needsUpdate=!0,M.instanceColor&&(M.instanceColor.needsUpdate=!0)}}},r=(S,T=2,_={})=>new Qe({color:new ee(S).multiplyScalar(T),fog:!1,..._});return{group:o,put:e,block:t,extrude:i,plate:a,swarm:s,light:r,trail:(S,T=1)=>r(S,T,{vertexColors:!0,blending:Ie,transparent:!0,depthWrite:!1,side:ht}),puff:(S,T,_,M,d,D,I)=>{const k=new ai(new ri({map:Ui(),color:S,transparent:!0,depthWrite:!1,blending:Ie,opacity:I,fog:!1}));return k.position.set(T,_,M),k.scale.set(d,D,1),k.userData.air=!0,o.add(k),k},lamp:(S,T)=>{const _=new si(S,0,T,1.6);return o.add(_),_}}}let ot=null;const Ui=()=>{if(ot)return ot;const o=document.createElement("canvas");o.width=o.height=128;const e=o.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=8;i++)t.addColorStop(i/8,`rgba(255,255,255,${(1-A(i/8,0,1))**1.4})`);return e.fillStyle=t,e.fillRect(0,0,128,128),ot=new Ze(o)},zi=new Set([Ct,_t,Et,Dt]);function Mt(o,e,t){const i=new ct,a=t.filter(s=>s[1]===0).sort((s,r)=>s[0]-r[0]);i.moveTo(-o,0);for(const[s,,r]of a)i.lineTo(s-r,0),i.absarc(s,0,r,Math.PI,0,!0);i.lineTo(o,0),i.lineTo(o,e),i.lineTo(-o,e),i.closePath();for(const[s,r,h]of t)if(r>0){const u=new oi;u.absarc(s,r,h,0,2*Math.PI,!0),i.holes.push(u)}return i}function Rt(o,e,t,i){const a=[],s=new Map,r=[[[0,0],[.5,.5]],[[.25,.25],[.75,.75]],[[.5,0],[0,.5]],[[.75,.25],[.25,.75]]];for(let u=0;u<t;u++)for(let v=0;v<o;v++)for(let S=0;S<e;S++)for(const[T,_]of r[u%4]){const M=v+T,d=S+_;s.set([u,M,d].join(),a.length),a.push({x:(M-o/2)*i,z:-d*i,layer:u,id:a.length})}const h=[];for(let u=0;u<t-1;u++)for(let v=0;v<o;v++)for(let S=0;S<e;S++)for(const[T,_]of r[u%4])for(const M of[[.25,.25],[-.25,-.25],[.25,-.25],[-.25,.25]]){const d=s.get([u+1,v+T+M[0],S+_+M[1]].join());d!==void 0&&h.push([s.get([u,v+T,S+_].join()),d])}return{sites:a,bonds:h}}const ft=1.3,at=ft/4;function Ii(){const o=pe(),e=21,{sites:t,bonds:i}=Rt(8,3,e,ft),a=o.swarm(t.length,W.atom(16777215,.4),"plain"),s=o.swarm(i.length,W.atom(10466511,.1),"rod"),r=300,h=o.swarm(r,(()=>{const y=W.atom(16742958,.8);return y.emissive.set(16730636),y.emissiveIntensity=.75,y})(),"plain"),u=o.puff(16756833,0,0,0,1.5,1.5,0),v=o.lamp(16738848,12);v.position.set(0,-2.4,2),v.intensity=40,o.puff(16734740,0,-4.2,-2,24,8,.5);const S=new ee(11124956),T=new ee(16747068),_=new ee,M=t.filter(y=>y.layer===7&&y.z>-.7).sort((y,N)=>Math.abs(y.x)-Math.abs(N.x))[0],d=new Float32Array(t.length*3),D=y=>5+3.4*A(y,3.5,9.5)+10.6*A(y,9.2,15),I=(y,N)=>ie((D(N)-y.layer-F(y.id)*.8)/.9),k=(y,N)=>{const R=A(I(y,N),0,1),p=1-R;return[y.x+p*(F(y.id,1)-.5)*1.6+.012*Math.sin(N*7+y.id),Z(-.9-F(y.id,2)*.7,(D(N)-y.layer-.9)*at,R),y.z+p*(F(y.id,3)-.5)*.8]};return{group:o.group,sky:{top:"#3a4a66",mid:"#2a1d22",low:"#3a1508",glow:"#7ea6d8"},fog:[10,22],key:15266047,fill:16752742,shots:[[0,[0,-.5,0],8.4,.24,.02],[4.4,[0,-.3,0],7.6,.16,.02],[6,[M.x,.25,M.z],4.3,.1,.1],[9.4,[M.x,.35,M.z],4,-.08,.1],[11.2,[0,1.5,-.5],9.6,-.16,.04],[15,[0,1.7,-.5],9,-.02,.04]],tags:[{text:"줄을 맞춘 결정",at:[1.8,1.25,.2],from:.6,to:5},{text:"녹은 실리콘",at:[-1.7,-1.9,.2],from:.6,to:5},{text:"빈자리에 쏙",at:y=>{const N=k(M,y);return[N[0],N[1]-.2,N[2]]},from:8.3,to:9.7,line:-1},{text:"끊기지 않는 한 덩어리",at:[0,2.6,.4],from:11,to:15}],step(y){const N=D(y);for(const E of t){const[l,x,c]=k(E,y),w=I(E,y);d.set([l,x,c],E.id*3),a.set(E.id,l,x,c,w>0?.185*Math.min(1,w*6):0),a.tint(E.id,_.lerpColors(T,S,ie((N-E.layer-.8)/2.6)))}a.done(),i.forEach(([E,l],x)=>{const c=A(N-t[l].layer-.8,.9,1.3),w=E*3,f=l*3;s.link(x,d[w],d[w+1],d[w+2],d[f],d[f+1],d[f+2],.045*c)}),s.done();for(let E=0;E<r;E++){const l=y*(.9+.7*F(E,3))+E*1.7;h.set(E,(F(E)-.5)*12+.24*Math.sin(l*1.9),-.55-F(E,1)*3.6+.16*Math.cos(l*1.6),.5-F(E,2)*4+.2*Math.sin(l*1.2),.185)}h.done();const R=ie((N-7-F(M.id)*.8)/.9),p=R>.55&&y<9.4?A(R,.55,1)*(1-A(y,8.4,9.3)):0;u.position.set(d[M.id*3],d[M.id*3+1],d[M.id*3+2]),u.material.opacity=.9*p}}}function Fi(){const o=pe(),e=15,{sites:t,bonds:i}=Rt(9,2,e,ft),a=.4,s=o.swarm(t.length,W.atom(16777215,.35),"plain"),r=o.swarm(i.length,W.atom(10465478,.1),"rod"),h=o.swarm(i.length,W.atom(3120127,.9),"plain"),u=22,v=o.swarm(2*u,W.atom(3120127,1)),S=o.swarm(u,W.atom(3120127,.6),"rod"),T=o.block(0,-.012,.35,16,.024,.03,o.light(16765066,1.5,{transparent:!0,opacity:0}),.01),_=o.lamp(16742972,16);T.castShadow=!1,T.userData.air=!0,_.position.set(5,5,3),_.intensity=26;const M=new ee(8228002),d=new ee(11124698),D=new ee,I=new Float32Array(t.length*3),k=R=>6.6*Math.sqrt(ie((R-4.7)/10.1)),y=(R,p)=>ie(R-p),N=(R,p)=>{let E=0;for(let l=p;l<e;l++)E+=y(R,l);return E*a};return{group:o.group,sky:{top:"#6a2a14",mid:"#2e1614",low:"#120d12",glow:"#ff8a4a"},fog:[10,22],key:16773346,fill:16751206,shots:[[0,[0,1,0],8,.24,.12],[4.2,[0,.7,0],7,.16,.14],[6,[.2,.3,0],5.6,.14,.14],[9.4,[.2,.3,0],5.2,-.04,.1],[11.2,[0,-.35,0],10.4,-.1,.04],[15,[0,-.35,0],10,.02,.04]],tags:[{text:"산소",at:[-1.3,2.2,.3],from:.5,to:4.6},{text:"실리콘",at:[1.6,-.45,.3],from:.5,to:4.6},{text:"사이사이에 산소가 끼어요",at:R=>[1.2,N(k(R),1)*.55+.1,.4],from:6,to:9.6},{text:"산화막",at:R=>[2.3,N(k(R),0)*.62,.4],from:10.8,to:15},{text:"원래 겉면",at:[-2.5,0,.5],from:10.8,to:15},{text:"아직 실리콘",at:[2.1,-2.6,.4],from:10.8,to:15}],step(R){const p=k(R),E=Array.from({length:e},(c,w)=>N(p,w));for(const c of t){const w=y(p,c.layer),f=c.x+w*(F(c.id,1)-.5)*.3,n=-c.layer*at-.16+E[c.layer]+w*(F(c.id,2)-.5)*.16,b=c.z+w*(F(c.id,3)-.5)*.3;I.set([f,n,b],c.id*3),s.set(c.id,f,n,b,.185),s.tint(c.id,D.lerpColors(M,d,w))}s.done(),i.forEach(([c,w],f)=>{const n=c*3,b=w*3,g=A(y(p,t[c].layer),.2+.4*F(f),.6+.4*F(f));r.link(f,I[n],I[n+1],I[n+2],I[b],I[b+1],I[b+2],.045),h.set(f,(I[n]+I[b])/2+.05*g*Math.sin(f),(I[n+1]+I[b+1])/2,(I[n+2]+I[b+2])/2+.06*g,.125*g)}),r.done(),h.done();const l=E[0]+.1,x=-p*at+.1;for(let c=0;c<u;c++){const w=c%3===0,f=w?4.2:3+F(c,4),n=(R/f+F(c))%1,b=(F(c,1)-.5)*7,g=.35-F(c,2)*3,z=R*2.4+c*2,P=w?n<.5?Z(5.4,l,n*2):Z(l,Math.min(x,l),(n-.5)*2):l+.1+5*Math.abs(2*n-1),m=b+.5*Math.sin(n*7+c)*(w&&n>.5?.5:1),U=.13*(n<.06?n/.06:n>.95?(1-n)/.05:1),L=U*Math.cos(z),H=U*Math.sin(z);v.set(2*c,m+L,P+H,g,U),v.set(2*c+1,m-L,P-H,g,U),S.link(c,m+L,P+H,g,m-L,P-H,g,U*.45)}v.done(),S.done(),T.material.opacity=.9*A(R,10.4,11.4)}}}function ki(){const o=pe(),e=18,t=14,i=1.7,a=.85,s=1,r=8;o.put(new ce(2*e,8,t),W.silicon(),0,-4.8,-t/2),o.block(0,-.8,-t/2,2*e,.8,t,W.silicon(),.01);const h=W.resist(),u=W.resist(),v=u.color.clone(),S=new ee(16752048),T=[];for(let l=-r;l<=r;l++)T.push(o.block(l*i,0,-t/2,a+.012,s-.006,t-.01,u,.008)),o.block((l+.5)*i,0,-t/2,i-a,s,t,h,.06);const _=5.3,M=1.75,d=o.light(9399295,.55,{transparent:!0,opacity:.5,blending:Ie,depthWrite:!1,side:ht}),D=new ke;o.group.add(D);for(let l=-2;l<=2;l++){const x=a/2,c=l*i,w=new ct([new J(c-x,s),new J(c+x,s),new J((c+x)*M,_),new J((c-x)*M,_)]),f=new li(w);for(let n=0;n<5;n++){const b=new se(f,d);b.position.z=-.1-n*.6,b.userData.air=!0,o.group.add(b)}}const I=Y(2106927,{metalness:.8,roughness:.3});for(let l=-2;l<=1;l++){const x=new se(new ce((i-a)*M,.1,3.2),I);x.position.set((l+.5)*i*M,_,-1.4),D.add(x)}for(const l of[-1,1]){const x=new se(new ce(2.6,.1,3.2),I);x.position.set(l*((2*i+a/2)*M+1.3),_,-1.4),D.add(x)}const k=new se(new ce(14,.16,3.2),Y(12575999,{transparent:!0,opacity:.22,roughness:.06,rim:.5,rimColor:12575999,flat:!0}));k.position.set(0,_+.14,-1.4),D.add(k);const y=new se(new lt(1,48,32),Y(11132159,{transparent:!0,opacity:.3,roughness:.03,clearcoat:1,rim:1.1,rimColor:13233407,flat:!0,depthWrite:!1}));y.scale.set(4.3,.62,2.4),y.position.set(0,3.1,-1.4),D.add(y);const N=o.block(0,0,-t/2+.03,2*e,1,t,Y(4175103,{transparent:!0,opacity:.34,roughness:.05,rim:.7,rimColor:10477823,flat:!0,depthWrite:!1}),.02);N.castShadow=!1;const R=o.swarm(130,W.atom(16747427,.6),"plain"),p=o.swarm(60,o.light(11967487,2.2)),E=o.lamp(9399295,7);return E.position.set(0,2.4,1),{group:o.group,sky:{top:"#4a3f3a",mid:"#2a2529",low:"#121218",glow:"#ffc878"},fog:[12,26],key:16771010,fill:16758896,shots:[[0,[0,2.7,-.6],11,.28,.09],[4.3,[0,2.7,-.6],10.4,.18,.09],[6,[0,.9,0],5,.16,.24],[9.3,[0,.8,0],4.8,-.02,.22],[11,[0,.7,0],7,-.14,.3],[15,[0,.55,0],6.6,.06,.34]],tags:[{text:"회로 그림판",at:[-1.49,_-.05,.3],from:.4,to:4.4},{text:"렌즈 · 그림을 줄여요",at:[2.4,3.1,.6],from:1.2,to:4.5},{text:"감광막",at:[2.55,.5,.1],from:.4,to:4.8},{text:"빛을 받은 곳",at:[0,.5,.1],from:6,to:9.8},{text:"가려진 곳",at:[i/2,s,-.3],from:6,to:9.6,line:1},{text:"현상액",at:[-1.9,1.45,.1],from:10.6,to:12.8},{text:"남은 감광막이 가림막이 돼요",at:[i/2,.5,.1],from:13.4,to:15}],step(l){const x=A(l,.6,1.8)*(1-A(l,9.3,10)),c=A(l,9.3,10.6);d.opacity=.2*x,E.intensity=9*x,D.position.y=c*7,D.visible=c<1,u.color.lerpColors(v,S,A(l,4.8,9)),u.emissive.set(16734854),u.emissiveIntensity=.38*A(l,4.8,9);const w=A(l,11.2,13.3);T.forEach(n=>{n.visible=w<.995,n.scale.y=Math.max(.01,1-w),n.position.y=(s-.006)*n.scale.y/2});const f=1.55*A(l,10.1,11)*(1-A(l,13.2,14.1));N.visible=f>.02,N.scale.y=Math.max(.01,f),N.position.y=f/2+.01;for(let n=0;n<130;n++){const b=11.2+F(n)*1.9,g=ie((l-b)/1.3),z=(Math.round((F(n,1)-.5)*8)+0)*i+(F(n,2)-.5)*a*.8;R.set(n,z+.5*g*Math.sin(n),Z(s*(1-A(b,11.2,13.3)),1.35,A(g,0,.8)),.06-F(n,3)*4,g>0&&g<1&&f>.6?.075*(1-g)+.015:0)}R.done();for(let n=0;n<60;n++){const b=(l*.5+F(n))%1,g=(n%5-2)*i+(F(n,1)-.5)*a*.8,z=Z(_,s,b);p.set(n,g*Z(1,M,(z-s)/(_-s)),z,-.1-F(n,2)*2.3,.032*x)}p.done()}}}function Oi(){const o=pe(),e=18,t=16,i=.4,a=31,s=12,r=4,h=a*s;o.put(new ce(2*e,8,t),W.silicon(),0,-4,-t/2);const u=W.atom(8363007,.55),v=o.swarm(h*r,u,"plain"),S=[o.block(0,0,-t/2-s*i*.86-.1,2*e,1,t,Y(9151733,{rim:.4,rimColor:11124223,roughness:.4}),.05),...[-1,1].map(f=>o.block(f*(e/2+a*i/2+.05),0,-3,e,1,6,Y(9151733,{rim:.4,rimColor:11124223,roughness:.4}),.05))],T=10,_=Array.from({length:T},(f,n)=>({x:n?(n-5)*1.7+(F(n)-.5):0,y:n?4+F(n,1)*1.5:4.2,z:n?-1.4-F(n,2)*3:.2,t:n?1.4+F(n,3)*1.7:2})),M=o.swarm(T,W.atom(8363007,.7)),d=o.swarm(T*4,W.atom(13226722,.35)),D=o.swarm(T*4,W.steel(),"rod"),I=o.puff(12175615,0,0,0,.9,.9,0),k=Array.from({length:7},(f,n)=>o.puff(n%2?5209087:9399295,(n-3)*2.7,6+F(n),-3-F(n,1)*3,9,4.4,.3)),y=f=>{const n=Math.floor(f/h),b=f%h,g=Math.floor(b/a);return{j:n,x:(b%a-(a-1)/2)*i+(g%2?i/2:0)+(n%2?i/2:0),y:.18+n*i*.82,z:-.08-g*i*.86-(n%2?i*.29:0)}},N=(f,n)=>n===0?4.9+F(f)*4.2:8+(n-1)*1.75+F(f)*2,R=(a-1)/2,p=6.1,E=[[.94,.33,0],[-.94,.33,0],[0,-.33,.94],[0,.6,-.8]],l=(f,n)=>{const b=y(n),g=n===R?p:N(n,b.j),z=n===R?2.2:1,P=ie((f-g)/z),m=ie(P/.6),U=1-A(P,.6,1),L=n===R?-1.15:(F(n,3)-.5)*1.3;return{u:P,x:b.x+U*L,y:Z(b.y+3.4,b.y+(n===R?.3:.1)*U,m*(.5+.5*m)),z:b.z+U*(n===R?.1:(F(n,4)-.5)*.5),t0:g,long:z}},x=(f,n)=>{const b=_[f];return[b.x+.1*Math.sin(n*.9+f*2),b.y+.08*Math.cos(n*1.1+f)-A(n,b.t,b.t+1.1)*.55*A(n,b.t,6),b.z]},c=(f,n,b)=>{const g=E[n],z=A(b,_[f].t,_[f].t+1.1),P=b*.5+f,m=(f?.8:1.15)*(.44+z*(1+.5*F(f,5+n))),[U,L,H]=x(f,b);return[U+(g[0]*Math.cos(P)+g[2]*Math.sin(P))*m,L+g[1]*m+z*(.5+.9*F(f,9+n)),H+(g[2]*Math.cos(P)-g[0]*Math.sin(P))*m]},w=[4,2];return{group:o.group,sky:{top:"#26357c",mid:"#171d3c",low:"#0c0f18",glow:"#6f8dff"},fog:[11,25],key:14082303,fill:8360959,shots:[[0,[0,3.2,0],8,.16,.06],[4.3,[0,3,0],7.4,.08,.08],[6,[-.2,.75,0],4.3,.12,.34],[9.3,[0,.6,0],4,-.04,.32],[11,[0,1,0],8.2,-.12,.16],[15,[0,.95,0],7.6,.02,.16]],tags:[{text:"재료 가스",at:[0,3.7,.5],from:.3,to:2.1,line:-1},{text:"막이 될 조각",at:f=>{const n=x(0,f);return[n[0],n[1]-.3,n[2]]},from:2.9,to:4.9,line:-1},{text:"떨어져 나간 조각",at:f=>{const n=c(w[0],w[1],f);return[n[0],n[1]-.13,n[2]]},from:2.9,to:4.9,line:-1},{text:"자리를 찾아 붙어요",at:f=>{const n=l(f,R);return[n.x,n.y+.2,n.z]},from:7.5,to:9.4,line:1},{text:"새로 쌓인 막",at:f=>[1.9,.1+.34*Z(1,4,A(f,9,14))*.5,.25],from:11,to:15},{text:"웨이퍼",at:[1.9,-.75,.2],from:11,to:15}],step(f){for(let P=0;P<h*r;P++){const m=l(f,P);v.set(P,m.x,m.y,m.z,m.u>0?Z(.12,.215,A(m.u,.5,.9))*Math.min(1,m.u*8):0)}v.done();const n=r*i*.82*A(f,5,14);S.forEach(P=>{P.visible=n>.02,P.scale.y=Math.max(.01,n),P.position.y=n/2});const b=l(f,R),g=A(b.u,.55,.64)*(1-A(b.u,.64,.9)),z=A(b.u,.94,1)*(1-A(f,p+2.3,p+3));I.position.set(b.x,b.y+.12,b.z),I.material.opacity=.9*Math.max(.75*A(b.u,0,.1)*(1-A(b.u,.9,1)),g,z),_.forEach((P,m)=>{const U=A(f,P.t,P.t+1.1),L=m?.8:1.15,H=1-A(f,4.7,5.6),[q,V]=x(m,f);M.set(m,q,V,P.z,.25*L*H),E.forEach((C,O)=>{const[G,j,B]=c(m,O,f);d.set(4*m+O,G,j,B,.15*L*H),D.link(4*m+O,q,V,P.z,G,j,B,U<.12?.045*L*H:0)})}),M.done(),d.done(),D.done(),k.forEach((P,m)=>{P.position.x=(m-3)*2.7+.6*Math.sin(f*.35+m*1.7),P.material.opacity=(.22+.1*Math.sin(f*.9+m*2.1))*A(f,.2,1.6)})}}}function Li(){const o=pe(),e=2.1,t=.5,i=.82,a=3.1,s=.285,r=8,h=[-a,0,a],u=[];for(let m=0;m<5;m++)for(let U=-5;U<=5;U++)u.push([U*a+(m%2?a/2:0),m*2.5,i]);const v=18,S=16,T=()=>Y(8885938,{metalness:.35,roughness:.4,rim:.2,rimColor:11124192});o.put(new ce(2*v,8,S),T(),0,-4,-S/2),o.plate(Mt(v,S,u),0,e,T(),0),o.plate(Mt(v,S,u),e,t,W.resist(),.07);const _=new ct;_.absarc(0,0,i+.03,0,Math.PI,!1),_.closePath();const M=new st(_,{depth:1,bevelEnabled:!1,curveSegments:40});M.rotateX(-Math.PI/2);const d=T(),D=u.map(([m,U])=>U===0?o.put(M,d,m,0,.004):o.put(new Fe(i-.004,i-.004,1,40).translate(0,.5,0),d,m,0,-U)),I=[],k=[],y=m=>m<7?5.5+m*.68:10.1+(m-7)*.148;for(let m=0;m<r;m++){const U=e-s*.45-m*(e/r),L=[];for(let H=-3;H<=3;H++)for(let q=0;q<=3;q++){const V=(H+(q%2?.5:0))*s,C=-q*s*.87-.1;Math.hypot(V,C)<i-.1&&L.push([V,C])}for(const H of[0,1,2]){const q=[2,0,3,1];for(let V=0;V<4;V++){const C=m*4+q.indexOf(V),O=y(C)+(H===1?0:H?.24:-.2),G=L.filter(([j,B])=>Math.min(3,Math.floor((j+i)/(2*i)*4))===V);G.length&&(G.forEach(([j,B])=>I.push({hole:H,x:h[H]+j,y:U,z:B,t:O,id:I.length})),k.push({hole:H,x:h[H]+G.reduce((j,B)=>j+B[0],0)/G.length,y:U+.1,z:G.reduce((j,B)=>j+B[1],0)/G.length,t:O}))}}}const N=o.swarm(I.length,W.atom(11122900,.35)),R=o.swarm(I.length,W.atom(2085298,.9)),p=o.swarm(k.length,o.light(16751164,3.2)),E=o.swarm(k.length,o.trail(16742942,1.5),"tail"),l=o.swarm(k.length,o.light(16756833,.8,{transparent:!0,opacity:.12,blending:Ie,depthWrite:!1})),x=o.lamp(16751178,5),c=Array.from({length:9},(m,U)=>({x:U?(U-4.5)*1.75+(F(U)-.5):0,y:U?4.3+F(U,1)*1.3:4.35,z:U?-1.2-F(U,2)*3.5:.2,t:U?1.2+F(U,3)*1.8:1.9})),w=o.swarm(c.length,W.atom(15912778,.5)),f=o.swarm(c.length*6,W.atom(2085298,.9)),n=o.swarm(c.length*6,W.steel(),"rod"),b=o.swarm(1,o.light(16751164,3)),g=o.puff(16747054,0,0,0,1.6,1.6,0),z=[[.87,.28,.4],[-.87,-.28,-.4],[-.35,.28,.89],[.35,-.28,-.89],[0,1,0],[0,-1,0]],P=Array.from({length:7},(m,U)=>o.puff(U%2?9067775:11561983,(U-3)*2.6,6+F(U)*1.1,-3-F(U,1)*3,9,4.6,.3));return{group:o.group,sky:{top:"#3a2470",mid:"#1d1838",low:"#0e1018",glow:"#8b5cff"},fog:[11,26],key:14273791,fill:9403391,shots:[[0,[0,3.5,0],8.2,.16,.06],[4.2,[0,3.2,0],7.6,.08,.08],[5.9,[0,2.15,-.1],4.6,.12,.42],[9.4,[0,1.95,-.1],4.2,-.06,.4],[11,[0,1.5,0],8.6,-.1,.17],[15,[0,1.35,0],8,.02,.15]],tags:[{text:"가스",at:[0,4.75,.2],from:0,to:1.9,line:1},{text:"불소 입자",at:[1.55,4.55,.4],from:2.6,to:5},{text:"이온",at:[-1.15,4,.3],from:2.9,to:5},{text:"감광막",at:[-1.15,e+.25,.1],from:6,to:9.6},{text:"실리콘",at:[0,1.25,.1],from:6,to:9.6},{text:"감광막 · 남아요",at:[1.55,e+.25,.1],from:10.8,to:15},{text:"구멍이 생겨요",at:[0,.95,.1],from:12.6,to:15}],step(m){let U=0;const L=[0,0,0];k.forEach((C,O)=>{m>C.t&&(L[C.hole]+=1/4);const G=ie((m-(C.t-.42))/.42),j=G>0&&G<1,B=C.y+4.6,X=Z(B,C.y,G*G*.4+G*.6);p.set(O,C.x,X,C.z,j?.075:0),E.set(O,C.x,X,C.z,j?.065:0,1.9);const Q=(m-C.t)/.34;if(l.set(O,C.x,C.y,C.z,Q>0&&Q<1?.08+.3*Math.sqrt(Q)*(1-Q)*2:0),C.hole===1&&Q>-.2&&Q<1.4){const K=Q<0?0:Math.exp(-Q*2.6);K>U&&(U=K,x.position.set(C.x,C.y+.35,C.z+.3))}}),x.intensity=4.5*U,p.done(),E.done(),l.done();const H=e/r;D.forEach((C,O)=>{const[G,j]=u[O],B=j===0?h.indexOf(G):-1,X=B>=0?L[B]:r*A(m,5.4,14.4),Q=B>=0?e-(Math.floor(X+1e-6)+.66)*H-.34*H*(X%1):e-X*H;C.visible=Q>.01,C.scale.y=Math.max(.01,Q)});for(const C of I){const O=ie((m-C.t)/1.5),G=O>0,j=C.x+(F(C.id)-.5)*2.6*O*O+.16*Math.sin(O*7+C.id),B=C.y+(4.6+1.6*F(C.id,6))*O*(.5+.5*O),X=C.z+(.2+.7*F(C.id,1))*O,Q=C.t>10&&F(C.id,7)>.42,K=O>=1?0:1-A(O,Q?.02:.72,Q?.16:1),ae=L[C.hole]>=Math.round((e-C.y)/H-.4)-.02||G;N.set(C.id,G?j:C.x,G?B:C.y,G?X:C.z,ae?.155*K*(1-.35*O):0);const re=C.t<10,ne=re?Math.max(3.4,C.t-1.1-F(C.id,2)*1.2):C.t-.3,$=ie((m-ne)/(re?1.1:.25)),te=C.id*2.4,me=C.x+.06*Math.cos(te),ge=C.y+.19,de=C.z+.06*Math.sin(te);R.set(C.id,G?j+.14*Math.cos(te+m*5):Z(C.x+(F(C.id,3)-.5)*1.1,me,A($,0,1)),G?B+.14*Math.sin(te+m*5):Z(C.y+2.1+F(C.id,4),ge,A($,0,1)),G?X:Z(C.z*.6,de,A($,0,1)),$>0?.095*K*Math.min(1,$*5):0)}N.done(),R.done(),c.forEach((C,O)=>{const G=A(m,C.t,C.t+1.1),j=O?.8:1.15,B=1-A(m,4.6,5.5),X=C.x+.1*Math.sin(m*.9+O*2),Q=C.y+.08*Math.cos(m*1.1+O);w.set(O,X,Q,C.z,.24*j*B),z.forEach((K,ae)=>{const re=m*.5+O,ne=Math.cos(re),$=Math.sin(re),te=j*(.44+G*(.85+.4*F(O,5+ae))),me=K[0]*ne+K[2]*$,ge=K[2]*ne-K[0]*$,de=X+me*te,ye=Q+K[1]*te-G*.35*F(O,9+ae),Te=C.z+ge*te;f.set(6*O+ae,de,ye,Te,.17*j*B),n.link(6*O+ae,X,Q,C.z,de,ye,Te,G<.12?.045*j*B:0)})}),w.done(),f.done(),n.done();const q=A(m,2.5,3.1)*(1-A(m,4.7,5.2)),V=3.65+.06*Math.sin(m*3)-2.2*A(m,4.5,5.2);b.set(0,-.75,V,.45,.15*q),g.position.set(-.75,V,.45),g.material.opacity=(.85+.1*Math.sin(m*9))*q,b.done(),P.forEach((C,O)=>{C.position.x=(O-3)*2.6+.6*Math.sin(m*.35+O*1.7),C.material.opacity=(.24+.1*Math.sin(m*.9+O*2.1))*A(m,.2,1.6)})}}}function Vi(){const o=pe(),e=17,t=14,i=3.1,a=1.25,s=1.5,r=5,h=W.copper(),u=W.oxide();o.put(new ce(2*e,8,t),W.silicon(),0,-4.5,-t/2),o.block(0,-.5,-t/2,2*e,.56,t,u,.01);for(let g=-r;g<=r;g++)o.block(g*i,.05,-t/2,a+.02,s-.056,t-.01,h,.01),o.block((g+.5)*i,0,-t/2,i-a,s,t,u,.035);const v=g=>(((g+i/2)%i+i)%i-i/2)/.62,S=g=>.98-.46*Math.exp(-(v(g)*v(g)))+.03*Math.sin(g*3.1),T=(g,z)=>{const P=new wt,m=z+1,U=new Float32Array(m*4*3),L=new Float32Array(m*4*3),H=new Float32Array(m*4*2),q=[];for(let O=0;O<z;O++)for(const G of[0,2]){const j=G*m+O,B=j+m;q.push(j,j+1,B,j+1,B+1,B)}P.setIndex(q),P.setAttribute("position",new We(U,3)),P.setAttribute("normal",new We(L,3)),P.setAttribute("uv",new We(H,2));const V=o.put(P,g);return V.frustumCulled=!1,{mesh:V,shape:(O,G)=>{for(let j=0;j<=z;j++){const B=(j/z-.5)*2*11,X=O(B),Q=G(B),K=(G(B+.02)-G(B-.02))/.04,ae=Math.hypot(K,1),re=[X,Q,Q,Q],ne=[0,0,0,-t];for(let $=0;$<4;$++){const te=$*m+j;U.set([B,re[$],ne[$]],te*3),L.set($<2?[0,0,1]:[-K/ae,1/ae,0],te*3),H.set([B,$<2?re[$]:ne[$]],te*2)}}for(const j of["position","normal","uv"])P.attributes[j].needsUpdate=!0}}},_=T(h,260),M=T(Y(5821366,{transparent:!0,opacity:.85,roughness:.4,rim:.4,rimColor:10481884,flat:!0}),260),d=T(Y(9428223,{transparent:!0,opacity:.22,roughness:.1,rim:.3,rimColor:13496575,flat:!0,depthWrite:!1}),200);d.mesh.castShadow=!1,M.mesh.castShadow=!1;const D=Y(14867661,{roughness:1,flat:!0}),I=o.block(0,0,-t/2,24,1.5,t,D,.04),k=150,y=o.swarm(k,D,"plain"),N=o.swarm(54,o.light(10854031,.8)),R=46,p=o.swarm(R,W.atom(14673650,.25)),E=o.swarm(R,W.copper(),"plain"),l=g=>Z(Z(1.02,.66,A(g,5.6,9.6)),-.02,A(g,9.6,12.3)),x=g=>{const z=l(g);return P=>s-.02+Math.max(0,Math.min(S(P),z)+.02)},c=g=>A(g,4.9,6)*(1-A(g,11.6,12.2)),w=g=>Math.max(0,g-3.4)*1.15,f=(g,z)=>{const P=((F(g,7)*18+w(z)*.6)%18+18)%18-9;return[P,x(z)(P)+.075*c(z)+.13,-.02-F(g,8)*2.6]};let n=0,b=9;for(let g=0;g<R;g++){const z=f(g,8.4),P=Math.abs(z[0]-1.4)+-z[2]*.8;P<b&&([n,b]=[g,P])}return{group:o.group,sky:{top:"#54708c",mid:"#2a3a4c",low:"#121a23",glow:"#b5dcff"},fog:[12,26],key:15988991,fill:12573183,shots:[[0,[0,1.4,0],8.6,.26,.2],[4.3,[0,1.6,0],8,.16,.14],[6,[i/2,2.15,0],4.6,.08,.045],[9.3,[i/2,2,0],4.4,-.04,.045],[11.4,[0,1.5,0],8,-.12,.12],[13.2,[0,1.1,-.4],8.4,-.2,.34],[15,[0,1.1,-.4],8,-.12,.36]],tags:[{text:"넘친 구리",at:[i/2,s+.55,.1],from:.4,to:4.6},{text:"홈",at:[0,.75,.1],from:.4,to:4.6},{text:"패드",at:[i/2+1.3,2.95,.1],from:6,to:9.8},{text:"하얀 알갱이",at:g=>{const z=f(n,g);return[z[0],z[1]+.13,z[2]]},from:7.3,to:9.5,line:1},{text:"무르게 변한 겉",at:g=>[i/2+.75,x(g)(i/2+.75)+.02,.02],from:6,to:9.8,line:-1},{text:"구리 선",at:[0,.8,.1],from:13,to:15},{text:"절연막",at:[i/2,.8,.1],from:13,to:15}],step(g){const z=l(g),P=x(g),m=s+Math.max(0,Math.min(1,z)),U=A(g,4.2,5.4)*(1-A(g,12.4,13.6)),L=Z(7.5,m+.33,U),H=w(g),q=c(g);_.shape(()=>s-.03,P),_.mesh.visible=z>0,M.mesh.visible=q>.02&&z>.01,M.mesh.visible&&M.shape(P,V=>P(V)+.075*q),d.mesh.visible=U>.9,d.mesh.visible&&d.shape(V=>P(V)+.075*q,()=>L),I.visible=U>.01,y.o.visible=N.o.visible=I.visible,I.position.y=L+.75;for(let V=0;V<k;V++){const C=((F(V)*20+H)%20+20)%20-10;y.set(V,C,L+.06,-.55-F(V,1)*5,.34+.12*F(V,2),.15+.1*F(V,3))}y.done();for(let V=0;V<54;V++){const C=((F(V,4)*20+H)%20+20)%20-10;N.set(V,C,L+.3+F(V,5)*.95,-.055*(.9+.1),.06+.1*F(V,6))}N.done();for(let V=0;V<R;V++){const[C,O,G]=f(V,g),j=A(g,5,5.6)*(1-A(g,12.2,12.8)),B=S(C)>=z&&z>0?1:0;p.set(V,C,O,G,.13*j);const X=H*5+V;E.set(V,C+.15*Math.cos(X),O+.15*Math.sin(X),G+.05,.055*j*B)}p.done(),E.done()}}}function rt(o,e,t){const a=document.createElement("canvas");a.width=a.height=1024;const s=a.getContext("2d");s.fillStyle=o,s.fillRect(0,0,1024,1024);let r=11;const h=()=>(r=r*16807%2147483647)/2147483647;for(let v=0;v<46;v++){const S=Math.floor(h()*15)*64+8,T=Math.floor(h()*15)*64+8,_=(1+Math.floor(h()*3))*64-16,M=(1+Math.floor(h()*3))*64-16;if(s.strokeStyle=e,s.lineWidth=2,s.globalAlpha=.55,h()<.5)for(let d=6;d<M;d+=9)s.beginPath(),s.moveTo(S,T+d),s.lineTo(S+_,T+d),s.stroke();else for(let d=6;d<_;d+=9)s.beginPath(),s.moveTo(S+d,T),s.lineTo(S+d,T+M),s.stroke();s.globalAlpha=.9,s.strokeStyle=t,s.strokeRect(S-4,T-4,_+8,M+8)}const u=new Ze(a);return u.colorSpace=Tt,u.anisotropy=8,u}function Bi(){const o=pe(),e=7.4,t=1.35,i=()=>{const p=Y(16777215,{metalness:.3,roughness:.55,flat:!0});return p.map=rt("#243347","#56749a","#3c5474"),p.emissive.set(0),p},a=[i(),i()];o.put(new ce(40,8,16),W.silicon(),3,-4.16,-4);for(const p of[-2,-1,0,1,2])for(const E of[0,1]){const l=E===0&&(p===0||p===1)?a[p]:void 0;o.block(p*e,-.2,-.9-E*5.6,6.7,.2,5,l??(a[2]??=i()),.04)}const s=Y(13884389,{metalness:.5,roughness:.42}),r=p=>{const E=Y(16762995,{metalness:.85,roughness:.3,flat:!0});return E.emissive.set(p?16726830:16751164),E.emissiveIntensity=0,E},h=[r(0),r(1)],u=-2.2,v=.35;[0,e].forEach((p,E)=>{for(const l of[-1,1])o.block(p+l*t,0,v,.95,.07,.95,s,.03),o.block(p+l*t,0,(v+u)/2-.2,.13,.05,v-u-.4,h[E],.02);if(!E)o.block(p,0,u,2*t+.13,.05,.13,h[0],.02);else for(const l of[-1,1])o.block(p+l*(t-.42),0,u,.97,.05,.13,h[1],.02)});const S=o.swarm(7,Y(3745567,{roughness:1}),"plain"),T=o.lamp(16726830,4),_=o.puff(16730682,e,.1,u,1.6,1.6,0);for(let p=0;p<7;p++)S.set(p,e+(F(p)-.5)*.55,.02,u+(F(p,1)-.5)*.22,.05+.04*F(p,2),.03);S.done(),T.position.set(e,.7,u+.3);const M=W.steel(),d=[-1,1].map(p=>{const E=new ke,l=[.035,.055,.1,.13,.13].map((c,w)=>new J(c,[0,.16,1,2,9][w])),x=new se(new ci([new J(0,0),...l],28),M);return x.castShadow=!0,x.rotation.set(.2,0,-p*.42),E.add(x),o.group.add(E),E}),D=9,I=o.swarm(D,o.light(16751164,3)),k=o.swarm(D,o.light(3535040,2.2)),y=[o.lamp(16751164,3.2),o.lamp(3535040,3.2)],N=p=>[[p-t-1.9,4.3,v+.85],[p-t,.16,v],[p-t,.13,u],[p+t,.13,u],[p+t,.16,v],[p+t+1.9,4.3,v+.85]],R=(p,E)=>{const l=p.slice(1).map((c,w)=>Math.hypot(...c.map((f,n)=>f-p[w][n])));let x=ie(E)*l.reduce((c,w)=>c+w,0);for(let c=0;c<l.length;c++){if(x<=l[c])return p[c].map((w,f)=>Z(w,p[c+1][f],x/l[c]));x-=l[c]}return p[p.length-1]};return{group:o.group,sky:{top:"#2b4a6b",mid:"#172534",low:"#0c1219",glow:"#7fc0ff"},fog:[13,28],key:15398143,fill:9421567,shots:[[0,[-.3,1,0],8,.3,.36],[3,[-1,.5,.2],4.6,.24,.3],[4.6,[-1,.5,.2],4.4,.18,.3],[6.3,[0,.7,-.6],7.4,.06,.56],[9.6,[0,.7,-.6],7.2,-.06,.56],[11.2,[e,.7,-.7],7.4,.08,.58],[15,[e,.5,-1],6,-.02,.6]],tags:[{text:"바늘",at:[-t-.9,1.1,.7],from:1.6,to:4.8},{text:"금속 패드",at:[-t+.2,.1,v+.75],from:1.6,to:4.8},{text:"신호",at:[-t-.75,1,.6],from:6,to:9.6},{text:"회로",at:[0,.2,u-.45],from:6,to:9.6},{text:"답",at:[t+.75,1,.6],from:6.6,to:9.6},{text:"끊긴 곳",at:[e,.25,u-.5],from:12.2,to:15},{text:"답이 없어요",at:[e+t+.3,1.1,.5],from:12.8,to:15}],step(p){const E=A(p,9.9,11.2),l=e*E,x=1.5*(1-A(p,.8,3)+A(p,9.5,10.1)-A(p,10.9,11.7)),c=.09*(A(p,2.9,3.4)-A(p,9.5,10)+A(p,11.6,11.9));d.forEach((z,P)=>z.position.set(l+(P?1:-1)*(t-c),.07+Math.max(0,x),v));const w=N(l),f=A(p,5,5.4)*(1-A(p,9.2,9.6)),n=A(p,11.8,12.2),b=[];for(let z=0;z<D;z++){const P=(((p-5)*.28+z/D)%1+1)%1,m=R(w,P),U=f>.5||n>.5&&P<.462,L=U?.085:0;I.set(z,...m,P<.5?L:0),k.set(z,...m,P>=.5&&f>.5?L:0),U&&P>.24&&P<.76&&b.push([P,m])}I.done(),k.done(),y.forEach((z,P)=>{const m=b.find(([U])=>P?U>=.5:U<.5);z.intensity=m?1.3:0,m&&z.position.set(m[1][0],m[1][1]+.35,m[1][2])}),h[0].emissiveIntensity=.35*f,h[1].emissiveIntensity=0,a[0].emissive.set(2080634).multiplyScalar(.28*A(p,8.2,9.2)),a[1].emissive.set(14694444).multiplyScalar(.3*A(p,12.8,13.8));const g=n*(.55+.45*Math.sin(p*6));T.intensity=2*g,_.material.opacity=.8*g}}}function Gi(){const o=pe(),e=Y(16777215,{roughness:.5,clearcoat:.3,clearcoatRoughness:.4,flat:!0});e.map=rt("#1d6b50","#2c8a69","#237a5b"),e.map.repeat.set(2,1.4),e.map.wrapS=e.map.wrapT=be,o.block(0,-.7,-3,26,.7,13,e,.05);const t=W.gold(),i=4.6,a=3.4,s=.5,r=-.3,h=[-1.3,-.65,0,.65,1.3],u=3.5,v=i/2-.3;for(const l of[-1,1])h.forEach(x=>o.block(l*u,0,r+x,.85,.05,.36,t,.02));const S=Y(16777215,{metalness:.4,roughness:.3,clearcoat:.6,clearcoatRoughness:.15,flat:!0});S.map=rt("#2c3d55","#6686ad","#465f80");const T=Y(3884888,{metalness:.5,roughness:.28}),_=new ke,M=(l,x,c,w,f)=>{const n=new se(l,x);n.position.set(c,w,f),n.castShadow=n.receiveShadow=!0,_.add(n)};M(new ce(i,s,a),[T,T,S,T,T,T],0,s/2,0);for(const l of[-1,1])h.forEach(x=>M(new ce(.32,.03,.3),t,l*v,s+.015,x));o.group.add(_);const d=Y(16754239,{roughness:.18,clearcoat:1,rim:.6,rimColor:16766362,transparent:!0,opacity:.94}),D=o.block(0,0,r,1,1,1,d,.3),I=new ke,k=new se(new Fe(.75,1.05,.55,40),Y(2304047,{roughness:.7})),y=new se(new Fe(.5,.5,8,40),W.steel());k.position.y=.275,y.position.y=4.5,k.castShadow=y.castShadow=!0,I.add(k,y),o.group.add(I);const N=.13,R=o.swarm(10,t),p=[-1,1].flatMap((l,x)=>h.map((c,w)=>{const f=N+s+.06,n=new hi([new oe(l*v,f,r+c),new oe(l*(v+.06),f+.62,r+c),new oe(l*(v+.75),f+.62,r+c),new oe(l*(u-.05),.07,r+c)]),b=new fi(n,56,.036,12);return o.put(b,t),{g:b,e:l,z:c,y:f,all:b.index.count,t:10.6+w*.62+x*.3}})),E=o.swarm(2,o.light(16773577,2.4));return{group:o.group,sky:{top:"#66788c",mid:"#323e4b",low:"#151b22",glow:"#ffe3ba"},fog:[13,28],key:16774890,fill:13623541,shots:[[0,[0,1.3,0],9.4,.42,.3],[4.3,[0,.9,0],8.6,.34,.28],[6,[1.7,.35,1.2],4,.42,.14],[9.2,[1.7,.3,1.2],3.8,.3,.14],[11,[.9,.5,0],7.4,.34,.44],[15,[.7,.4,0],7,.16,.46]],tags:[{text:"칩",at:l=>[-1.3,Z(3.1,.6,A(l,.8,4.4)),1.5],from:.6,to:4.8},{text:"기판",at:[2.5,.05,1.5],from:.6,to:4.8},{text:"접착층",at:[2.3,.05,1.5],from:6,to:9.6,line:-1},{text:"가는 금속 선",at:[2.95,1.5,.2],from:11.4,to:15}],step(l){const x=A(l,.6,4.6),c=A(l,5.6,8.4),w=Z(.3,N,c),f=Z(2.9,.01,x),n=Z(-.7,0,A(l,.4,2.8));D.scale.set(Z(i-.25,i+.34,c),w,Z(a-.25,a+.34,c)),D.position.set(n,f+w/2,r),d.emissive.set(16738842),d.emissiveIntensity=.55*A(l,7,8.6)*(1-A(l,9.6,11)),_.position.set(n,f+w,r),I.position.set(n,f+w+s+7*A(l,9.2,10.6),r),I.visible=l<10.6;let b=0;for(p.forEach((g,z)=>{const P=ie((l-g.t)/.75);if(g.g.setDrawRange(0,Math.floor(g.all/72*P)*72),R.set(z,g.e*v,g.y,r+g.z,P>0?.085:0,.06),P>0&&P<1&&b<2){const m=g.g.parameters.path.getPointAt(P);E.set(b++,m.x,m.y,m.z,.06)}});b<2;)E.set(b++,0,0,0,0);E.done(),R.done()}}}const ji=[Ii,Fi,ki,Li,Oi,Vi,Bi,Gi],nt=84,Hi=o=>o*o*o*(o*(o*6-15)+10);function Wi(o,e){let t=0;for(;t<o.length-2&&e>o[t+1][0];)t++;const i=o[t],a=o[t+1],s=Hi(ie((e-i[0])/(a[0]-i[0])));return{at:i[1].map((r,h)=>Z(r,a[1][h],s)),far:Z(i[2],a[2],s),turn:Z(i[3],a[3],s),down:Z(i[4],a[4],s)}}function Qi(o,e,t,i,a,s){const r=Wi(e,t),h=i/a,u=r.far*Math.max(1,Math.min(2.1,.97/h))*(a/(a-s-nt))*.72;return o.aspect=h,o.position.set(r.at[0]+u*Math.sin(r.turn)*Math.cos(r.down),r.at[1]+u*Math.sin(r.down),r.at[2]+u*Math.cos(r.turn)*Math.cos(r.down)),o.lookAt(...r.at),o.setViewOffset(i,a,0,(nt-s)/2,i,a),o.updateProjectionMatrix(),o.updateMatrixWorld(),Math.max(0,u-r.far)}function $i(o,e,t,i,a,s,r){return[Math.max(i+8,Math.min(a-i-8,o)),Math.max(r+4,Math.min(s-nt-16,e-46*t))]}function Zi(o){const e=new bt,t=new se(new ce(20,20,20),new Qe({color:2238520,side:mi}));e.add(t);const i=(r,h,u,v,S,T,_=16777215)=>{const M=new se(new vi(v,S),new Qe({color:new ee(_).multiplyScalar(T),side:ht}));M.position.set(r,h,u),M.lookAt(0,0,0),e.add(M)};i(0,9,2,12,7,5),i(-9,3,4,3,9,4,14674175),i(9,2,3,2,10,3,16771542),i(0,2,9.5,14,1.2,1.6),i(0,4,-9,16,4,1.4,13227263);const a=new kt(o),s=a.fromScene(e,.03).texture;return a.dispose(),s}function qi(o){const e=document.createElement("canvas");e.width=512,e.height=512;const t=e.getContext("2d"),i=t.createLinearGradient(0,0,0,512);if(i.addColorStop(0,o.top),i.addColorStop(.5,o.mid),i.addColorStop(1,o.low),t.fillStyle=i,t.fillRect(0,0,512,512),o.glow){const s=t.createRadialGradient(256,130,0,256,130,330);s.addColorStop(0,o.glow+"88"),s.addColorStop(.5,o.glow+"2c"),s.addColorStop(1,o.glow+"00"),t.fillStyle=s,t.fillRect(0,0,512,512)}const a=new Ze(e);return a.colorSpace=Tt,a}function Ji(o,e=ji){let t;try{t=new Ft({canvas:o,antialias:!1,powerPreference:"high-performance"})}catch{return null}t.shadowMap.enabled=!0,t.shadowMap.type=ui,t.toneMapping=yt,t.toneMappingExposure=1.12;const i=new bt,a=new di(36,1,.1,80);i.environment=Zi(t),i.environmentIntensity=.75;const s=new pi(16777215,1119260,.7),r=new gt(16777215,2.6),h=new gt(16777215,.8);r.position.set(-4.5,10,7),r.castShadow=!0,r.shadow.mapSize.set(2048,2048),r.shadow.radius=4,r.shadow.bias=-4e-4,r.shadow.normalBias=.02,Object.assign(r.shadow.camera,{left:-9,right:9,top:9,bottom:-7,near:1,far:30}),h.position.set(3.5,13,-7),i.add(s,r,h);const u=new xe(4,4,{type:Me,samples:4}),v=new bi(t,u),S=new Pi(i,a),T=new he(i,a,4,4),_=new Pe(new J(4,4),.42,.5,1.15);T.updateGtaoMaterial({radius:.5,distanceExponent:1.4,thickness:1,scale:1.25,samples:12}),T.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12});const M=T;M._overrideVisibility=()=>i.traverse(l=>{!l.userData.air||!l.visible||(l.visible=!1,M._visibilityCache.push(l))}),v.addPass(S),v.addPass(T),v.addPass(_),v.addPass(new Ai);const d=new Map,D=l=>{let x=d.get(l);if(!x){const c=e[l]();d.set(l,x={w:c,bg:qi(c.sky)})}return x};let I=-1,k="",y=0,N=0,R=0;const p=new oe,E=l=>{const{w:x,bg:c}=D(l);I>=0&&i.remove(D(I).w.group),i.add(x.group),i.background=c,i.fog=new gi(x.sky.mid,...x.fog),r.color.set(x.key),h.color.set(x.fill),s.color.set(x.fill).lerp(new ee(16777215),.45),I=l,N=0};return{tags:l=>D(l).w.tags,warm(l){if(I===l)return Promise.resolve();E(l),D(l).w.step(0),t.setRenderTarget(u);const x=t.compileAsync(i,a);return t.setRenderTarget(null),x},draw(l,x,c,w,f){const n=D(l).w;I!==l&&E(l);const b=performance.now(),g=b-R;R=b,g<120&&(N=g>25?N+1:Math.max(0,N-.5)),N>24&&y<3&&(y++,N=0,k="");const z=c+"x"+w;if(z!==k){k=z;const U=Math.min(devicePixelRatio||1,y>1?1:1.75,Math.sqrt((y?2e6:3e6)/(c*w)));t.setPixelRatio(U),t.setSize(c,w,!1),v.setPixelRatio(U),v.setSize(c,w),T.enabled=y<1,_.enabled=y<3}n.step(x);const P=Qi(a,n.shots,x,c,w,f),m=i.fog;return m.near=n.fog[0]+P,m.far=n.fog[1]+P,v.render(),n.tags.map(U=>(p.set(...typeof U.at=="function"?U.at(x):U.at).project(a),{x:(p.x+1)/2*c,y:(1-p.y)/2*w,on:x>=U.from&&x<U.to}))},dispose(){d.forEach(({w:l,bg:x})=>{x.dispose(),l.group.traverse(c=>{const w=c;w.geometry&&!zi.has(w.geometry)&&w.geometry.dispose(),w.material&&[w.material].flat().forEach(f=>f.dispose())})}),i.environment?.dispose(),v.dispose(),u.dispose(),t.dispose(),t.forceContextLoss()}}}export{Wi as aim,Qi as frame,Ji as microStage,$i as place};

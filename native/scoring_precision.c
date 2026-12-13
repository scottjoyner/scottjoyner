/* Shared normalization over FP32 input; accumulation policies isolated. */
#include <math.h>
#include <stddef.h>
int score_precision(const float *a,size_t n,const size_t *t,size_t k,double *out,int mode) {
    if(!a || !t || !out || !n || !k || mode<0 || mode>3) return -1;
    for(size_t j=0;j<k;j++) if(t[j]>=n) return -1;
    float m=-INFINITY;
    for(size_t i=0;i<n;i++) { if(!isfinite(a[i])) return -1; if(a[i]>m) m=a[i]; }
    float s=0.0f,c=0.0f;
    double d=0.0;
    for(size_t i=0;i<n;i++) {
        if(mode==3) { d+=exp((double)a[i]-(double)m); continue; }
        float v=expf(a[i]-m);
        if(mode==0) s+=v;
        else if(mode==1) { float y=v-c, next=s+y; c=(next-s)-y; s=next; }
        else d+=(double)v;
    }
    double z=log(mode<2?(double)s:d);
    for(size_t j=0;j<k;j++) out[j]=((double)a[t[j]]-(double)m)-z;
    return 0;
}

// glass.mm — N-API module: a native macOS Liquid Glass pane (NSGlassEffectView) inserted
// beneath an Electron BrowserWindow's web contents. Where the page paints transparent, the
// user sees real glass: system lensing and highlights over whatever is behind the window.
//
// Apple silicon, N-API, so the binary keeps loading across Electron upgrades.
//   clang++ -shared -fPIC -std=c++17 -arch arm64 -DNAPI_VERSION=8 -undefined dynamic_lookup \
//     -I<node headers>/include/node glass.mm -framework AppKit -framework Foundation -o glass-frost.node
#import <AppKit/AppKit.h>
#import <node_api.h>
#import <objc/runtime.h>
static NSGlassEffectView* Frost(NSGlassEffectView* glass);

static NSMutableDictionary<NSNumber*, NSGlassEffectView*>* g_panes;
static NSInteger g_next = 1;

// Electron's getNativeWindowHandle(): an NSView* (the content view) or an NSWindow*, as bytes.
static NSWindow* WindowFromHandle(napi_env env, napi_value handle) {
  void* data = nullptr; size_t length = 0;
  if (napi_get_buffer_info(env, handle, &data, &length) != napi_ok || !data || length < sizeof(void*)) return nil;
  id obj = *reinterpret_cast<id*>(data);
  if (!obj) return nil;
  if ([obj isKindOfClass:[NSWindow class]]) return obj;
  if ([obj isKindOfClass:[NSView class]]) return [(NSView*)obj window];
  return nil;
}

static double Number(napi_env env, napi_value obj, const char* key, double fallback) {
  napi_value v;
  if (napi_get_named_property(env, obj, key, &v) != napi_ok) return fallback;
  double d;
  return napi_get_value_double(env, v, &d) == napi_ok ? d : fallback;
}

static NSGlassEffectView* Pane(napi_env env, napi_value idValue) {
  double id;
  if (!g_panes || napi_get_value_double(env, idValue, &id) != napi_ok) return nil;
  return g_panes[@((NSInteger)id)];
}

// Rects arrive in CSS pixels from the page; y is flipped with contentHeight (CSS px).
static NSRect RectFromObject(napi_env env, napi_value obj, NSSize bounds) {
  double ch = Number(env, obj, "contentHeight", bounds.height);
  return NSMakeRect(Number(env, obj, "x", 0), ch - Number(env, obj, "y", 0) - Number(env, obj, "height", 0),
                    Number(env, obj, "width", 0), Number(env, obj, "height", 0));
}

static bool PaneAvailable() {
  if (@available(macOS 26.0, *)) return NSClassFromString(@"NSGlassEffectView") != nil;
  return false;
}

// attach(handle, {x, y, width, height, contentHeight}) -> id (0 when unavailable)
static napi_value Attach(napi_env env, napi_callback_info info) {
  size_t argc = 2; napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  napi_value result; napi_create_double(env, 0, &result);
  if (!PaneAvailable()) return result;
  NSWindow* window = argc >= 1 ? WindowFromHandle(env, args[0]) : nil;
  if (!window || !window.contentView) return result;
  NSView* content = window.contentView;
  NSRect frame = argc >= 2 ? RectFromObject(env, args[1], content.bounds.size) : content.bounds;
  NSGlassEffectView* glass = [[NSGlassEffectView alloc] initWithFrame:frame];
  glass.style = NSGlassEffectViewStyleRegular;
  glass.cornerRadius = 0;
  glass.tintColor = nil;
  // At the bottom of the content view: behind the web contents, in front of the window.
  [content addSubview:glass positioned:NSWindowBelow relativeTo:nil];
  // Owned by this module for the process lifetime (an autoreleased dictionary would dangle).
  if (!g_panes) g_panes = [[NSMutableDictionary alloc] init];
  NSInteger id = g_next++;
  g_panes[@(id)] = glass;
  // The view hierarchy and dictionary retain the pane until detach.
#if !__has_feature(objc_arc)
  [glass release];
#endif
  napi_create_double(env, (double)id, &result);
  return result;
}

// setRect(id, {x, y, width, height, contentHeight})
static napi_value SetRect(napi_env env, napi_callback_info info) {
  size_t argc = 2; napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  NSGlassEffectView* glass = argc >= 1 ? Pane(env, args[0]) : nil;
  if (glass && argc >= 2) {
    glass.frame = RectFromObject(env, args[1], glass.superview.bounds.size);
    Frost(glass).frame = glass.frame;
  }
  return nullptr;
}

// At either endpoint keep just the original native material.
static char frostKey;
static NSGlassEffectView* Frost(NSGlassEffectView* glass) {
  return objc_getAssociatedObject(glass, &frostKey);
}

static napi_value SetStyle(napi_env env, napi_callback_info info) {
  size_t argc = 2; napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  NSGlassEffectView* glass = argc >= 1 ? Pane(env, args[0]) : nil;
  double frost;
  if (!glass || argc < 2 || napi_get_value_double(env, args[1], &frost) != napi_ok ||
      !(frost >= 0 && frost <= 100)) return nullptr;
  NSGlassEffectView* overlay = Frost(glass);
  glass.style = frost == 100 ? NSGlassEffectViewStyleRegular : NSGlassEffectViewStyleClear;
  if (frost == 0 || frost == 100) {
    [overlay removeFromSuperview];
    objc_setAssociatedObject(glass, &frostKey, nil, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
  } else {
    if (!overlay) {
      overlay = [[NSGlassEffectView alloc] initWithFrame:glass.frame];
      overlay.style = NSGlassEffectViewStyleRegular;
      overlay.cornerRadius = glass.cornerRadius;
      overlay.tintColor = glass.tintColor;
      [glass.superview addSubview:overlay positioned:NSWindowAbove relativeTo:glass];
      objc_setAssociatedObject(glass, &frostKey, overlay, OBJC_ASSOCIATION_RETAIN_NONATOMIC);
#if !__has_feature(objc_arc)
      [overlay release];
#endif
    }
    overlay.alphaValue = frost / 100.0;
  }
  return nullptr;
}

// setCorner(id, radius)
static napi_value SetCorner(napi_env env, napi_callback_info info) {
  size_t argc = 2; napi_value args[2];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  NSGlassEffectView* glass = argc >= 1 ? Pane(env, args[0]) : nil;
  if (glass && argc >= 2) { double r; if (napi_get_value_double(env, args[1], &r) == napi_ok) { glass.cornerRadius = r; Frost(glass).cornerRadius = r; } }
  return nullptr;
}

// setTint(id, r, g, b, a) in sRGB 0..1; a = 0 clears the tint.
static napi_value SetTint(napi_env env, napi_callback_info info) {
  size_t argc = 5; napi_value args[5];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  NSGlassEffectView* glass = argc >= 1 ? Pane(env, args[0]) : nil;
  if (glass && argc >= 5) {
    double c[4] = {0};
    for (int i = 0; i < 4; i++) napi_get_value_double(env, args[i + 1], &c[i]);
    glass.tintColor = c[3] <= 0 ? nil : [NSColor colorWithSRGBRed:c[0] green:c[1] blue:c[2] alpha:c[3]];
    Frost(glass).tintColor = glass.tintColor;
  }
  return nullptr;
}

// detach(id)
static napi_value Detach(napi_env env, napi_callback_info info) {
  size_t argc = 1; napi_value args[1];
  napi_get_cb_info(env, info, &argc, args, nullptr, nullptr);
  NSGlassEffectView* glass = argc >= 1 ? Pane(env, args[0]) : nil;
  if (glass) {
    [Frost(glass) removeFromSuperview];
    [glass removeFromSuperview];
    for (id key in g_panes.allKeys) if (g_panes[key] == glass) [g_panes removeObjectForKey:key];
  }
  return nullptr;
}

// isSupported() -> boolean
static napi_value IsSupported(napi_env env, napi_callback_info) {
  napi_value result; napi_get_boolean(env, PaneAvailable(), &result);
  return result;
}

napi_value Init(napi_env env, napi_value exports) {
  napi_property_attributes attrs = static_cast<napi_property_attributes>(napi_default | napi_enumerable);
  napi_property_descriptor props[] = {
    {"attach", nullptr, Attach, nullptr, nullptr, nullptr, attrs, nullptr},
    {"setRect", nullptr, SetRect, nullptr, nullptr, nullptr, attrs, nullptr},
    {"setStyle", nullptr, SetStyle, nullptr, nullptr, nullptr, attrs, nullptr},
    {"setCorner", nullptr, SetCorner, nullptr, nullptr, nullptr, attrs, nullptr},
    {"setTint", nullptr, SetTint, nullptr, nullptr, nullptr, attrs, nullptr},
    {"detach", nullptr, Detach, nullptr, nullptr, nullptr, attrs, nullptr},
    {"isSupported", nullptr, IsSupported, nullptr, nullptr, nullptr, attrs, nullptr},
  };
  napi_define_properties(env, exports, sizeof props / sizeof props[0], props);
  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, Init)

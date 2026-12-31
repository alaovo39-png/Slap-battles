#!/usr/bin/env python3
"""Pack an unsigned APK from aapt2 output + classes.dex + assets folder.

Aligns resources.arsc and any other STORED entry to 4 bytes (zipalign -f 4 equivalent)
by padding the local extra field, so apksigner can add a valid v2 signature block.
"""
import os
import struct
import sys
import zipfile


def read_entries(apk_path):
    """Return list of (name, bytes, method) preserving the aapt2 order."""
    out = []
    with zipfile.ZipFile(apk_path) as z:
        for info in z.infolist():
            data = z.read(info.filename)
            out.append((info.filename, data, info.compress_type))
    return out


def collect_assets(assets_dir):
    out = []
    for root, dirs, files in os.walk(assets_dir):
        dirs.sort()
        for f in sorted(files):
            full = os.path.join(root, f)
            rel = os.path.relpath(full, assets_dir).replace(os.sep, '/')
            out.append(('assets/' + rel, full))
    return out


def build(resources_apk, dex_path, assets_dir, out_path):
    entries = read_entries(resources_apk)
    blobs = []
    # dex
    with open(dex_path, 'rb') as f:
        blobs.append(('classes.dex', f.read(), zipfile.ZIP_DEFLATED))
    # assets (deflate everything, three.min.js compresses well)
    for name, path in collect_assets(assets_dir):
        with open(path, 'rb') as f:
            data = f.read()
        comp = zipfile.ZIP_STORED if name.endswith(('.png', '.jpg')) else zipfile.ZIP_DEFLATED
        blobs.append((name, data, comp))

    if os.path.exists(out_path):
        os.remove(out_path)

    written = []
    with zipfile.ZipFile(out_path, 'w') as z:
        for name, data, method in entries + blobs:
            if method == zipfile.ZIP_STORED and not name.startswith('assets/'):
                # emulate zipalign for stored entries
                zi = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                zi.compress_type = zipfile.ZIP_STORED
                name_len = len(name.encode('utf-8'))
                base = 30 + name_len + len(zi.extra)
                # find pad so that local header offset + 30 + name_len + extra_len is 4-aligned
                offset_guess = z.fp.tell() if hasattr(z, 'fp') and z.fp else None
                pad = 0
                zi.extra = b''
                # compute using current position
                pos = z.fp.tell() if hasattr(z, 'fp') else 0
                need = (4 - ((pos + 30 + name_len) % 4)) % 4
                if need:
                    zi.extra = b'\x00' * need
                z.writestr(zi, data)
            else:
                zi = zipfile.ZipInfo(name, date_time=(1980, 1, 1, 0, 0, 0))
                zi.compress_type = method
                zi.external_attr = 0o644 << 16
                z.writestr(zi, data)
            written.append(name)

    print('packed %d entries -> %s (%d bytes)' % (len(written), out_path, os.path.getsize(out_path)))
    for n in written:
        print('   ', n)


if __name__ == '__main__':
    if len(sys.argv) != 5:
        print('usage: pack_apk.py resources.apk classes.dex assets_dir out.apk')
        sys.exit(2)
    build(sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4])

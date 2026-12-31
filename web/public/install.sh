#!/bin/sh
# Installs ichor for you alone, without a password: curl -fsSL https://ichor.deewkr.world/install.sh | sh
# release/pack fills in the version and the checksum.
set -eu

# Everything is in here and starts on the last line, so half a download does nothing.
main() {
  version='0.1.0'
  checksum='312aef6c596fc3dbd16cc01e7bbc31e7c670fd74153b5c095097382ce07e6d66'
  from=${ICHOR_FROM:-https://ichor.deewkr.world}
  name=ichor-v$version-macos-arm64
  bin=$HOME/.local/bin
  share=$HOME/.local/share/ichor

  [ "$(uname -s)" = Darwin ] || stop "ichor is only for macs"
  # A terminal made for intel macs says it is one, so ask the chip itself.
  [ "$(sysctl -n hw.optional.arm64 2>/dev/null || true)" = 1 ] || stop "ichor needs a mac with apple silicon"
  macos=$(sw_vers -productVersion)
  [ "${macos%%.*}" -ge 15 ] || stop "ichor needs macos 15 or newer, and this is $macos"

  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  curl -fsSL "$from/$name.tar.gz" -o "$work/ichor.tar.gz" || stop "the download failed. try again in a moment"
  got=$(shasum -a 256 "$work/ichor.tar.gz")
  [ "${got%% *}" = "$checksum" ] || stop "the download is damaged. try again"
  tar -xzf "$work/ichor.tar.gz" -C "$work"
  [ "$("$work/$name/ichor" --version)" = "ichor $version" ] || stop "ichor doesn't start on this mac"

  mkdir -p "$bin" "$share"
  cp -R "$work/$name/LICENSE" "$work/$name/licenses" "$work/$name/skills" "$share/"
  # In one step, so there is never half a program, even when it replaces an older one.
  cp "$work/$name/ichor" "$bin/.ichor-new"
  mv -f "$bin/.ichor-new" "$bin/ichor"

  echo "ichor $version is installed"
  echo
  case ":$PATH:" in
    *":$bin:"*) echo "see what can be cleaned: ichor" ;;
    *)
      echo "paste this once, so your terminal finds it:"
      echo
      # shellcheck disable=SC2016
      echo '  echo '\''export PATH="$HOME/.local/bin:$PATH"'\'' >> ~/.zshrc && source ~/.zshrc'
      echo
      echo "then see what can be cleaned: ichor"
      ;;
  esac
}

stop() {
  echo "not installed: $1" >&2
  exit 1
}

main

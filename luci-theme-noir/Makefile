#
# luci-theme-noir — a Noir theme for LuCI
#
# This is free software, licensed under the MIT License.
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=Noir Theme (dark, brass accent)
LUCI_DEPENDS:=+luci-base
LUCI_PKGARCH:=all
# ship cascade.css as-is: csstidy mangles the inline SVG data URI and
# silently drops a large part of the stylesheet
LUCI_MINIFY_CSS:=0

PKG_VERSION:=0.1.0
PKG_RELEASE:=1
# MIT for the theme, Apache-2.0 for parts derived from LuCI/Bootstrap (see
# NOTICE in the repository), OFL-1.1 for the bundled Bebas Neue font
PKG_LICENSE:=MIT Apache-2.0 OFL-1.1

define Package/luci-theme-noir/postrm
#!/bin/sh
[ -n "$${IPKG_INSTROOT}" ] || {
	uci -q delete luci.themes.Noir
	if [ "$$(uci -q get luci.main.mediaurlbase)" = "/luci-static/noir" ]; then
		# bootstrap only if it is installed; otherwise drop the option and
		# let LuCI fall back to the first working entry in luci.themes
		if [ -d /www/luci-static/bootstrap ]; then
			uci -q set luci.main.mediaurlbase=/luci-static/bootstrap
		else
			uci -q delete luci.main.mediaurlbase
		fi
	fi
	uci commit luci
}
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature

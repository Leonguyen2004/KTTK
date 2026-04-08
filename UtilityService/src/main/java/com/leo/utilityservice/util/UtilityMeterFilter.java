package com.leo.utilityservice.util;

import com.leo.utilityservice.dto.ServiceItemType;
import com.leo.utilityservice.dto.ServiceTypeDTO;

public final class UtilityMeterFilter {

    private UtilityMeterFilter() {}

    /** Loại theo chỉ số công tơ — chỉ cần METERED. */
    public static boolean isMetered(ServiceTypeDTO st) {
        return st != null && st.getType() == ServiceItemType.METERED;
    }
}

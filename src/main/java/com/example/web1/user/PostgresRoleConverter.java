package com.example.web1.user;

import org.eclipse.persistence.mappings.DatabaseMapping;
import org.eclipse.persistence.mappings.converters.Converter;
import org.eclipse.persistence.sessions.Session;
import org.postgresql.util.PGobject;

import java.sql.SQLException;
import java.sql.Types;

public class PostgresRoleConverter implements Converter {
    @Override
    public Object convertObjectValueToDataValue(Object value, Session session) {
        if (value == null) {
            return null;
        }

        PGobject role = new PGobject();
        role.setType("user_role");
        try {
            role.setValue(((Role) value).name());
        } catch (SQLException error) {
            throw new IllegalArgumentException("Unable to convert user role", error);
        }
        return role;
    }

    @Override
    public Object convertDataValueToObjectValue(Object value, Session session) {
        return value == null ? null : Role.valueOf(value.toString());
    }

    @Override
    public boolean isMutable() {
        return false;
    }

    @Override
    public void initialize(DatabaseMapping mapping, Session session) {
        mapping.getField().setType(PGobject.class);
        mapping.getField().setSqlType(Types.OTHER);
    }
}
